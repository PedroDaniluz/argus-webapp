"use client";

import { useEffect, useRef, useState } from "react";

import type { LocationResponse } from "@/lib/api/generated/model";

export type StreamStatus = "connecting" | "live" | "reconnecting" | "offline";

/** Reused across reconnects; the token is good for about fifteen minutes. */
let cachedToken: { value: string; expiresAt: number } | null = null;

/**
 * Must be called on sign-out. The cache is module-level so it survives the
 * client-side navigation to /login, and without this the next account to sign in
 * on the same tab would open the stream with the previous account's token.
 */
export function clearStreamToken() {
  cachedToken = null;
}

/**
 * `/api/auth/stream-token` is a serverless function. Fetching it on every
 * reconnect turns a retry loop into an invocation bill, so the token is held
 * until it is nearly expired.
 */
async function streamToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - 60_000 > Date.now()) {
    return cachedToken.value;
  }
  const response = await fetch("/api/auth/stream-token", { cache: "no-store" });
  if (!response.ok) throw new Error("no token");
  const { token, expiresAt } = await response.json();
  cachedToken = { value: token, expiresAt };
  return token;
}

/**
 * Opens the position stream straight at the API.
 *
 * Not through a Route Handler: SSE is a long-lived connection and serverless
 * functions bill by duration and die on their timeout. The native `EventSource`
 * cannot send an `Authorization` header, so this reads the SSE framing off a
 * `fetch` body instead.
 */
export function useLocationStream(initial: LocationResponse[]) {
  const [byDevice, setByDevice] = useState<Map<string, LocationResponse>>(
    () => new Map(initial.map((location) => [location.deviceCode, location])),
  );
  const [status, setStatus] = useState<StreamStatus>("connecting");
  const attempt = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let cancelled = false;
    let waitingForTab = false;

    function retry() {
      if (cancelled) return;
      attempt.current += 1;
      setStatus(attempt.current > 3 ? "offline" : "reconnecting");

      // A hidden tab retrying all night is how a dashboard left open turns into
      // thousands of requests. Park it and let `resume` pick it back up.
      if (document.hidden) {
        waitingForTab = true;
        return;
      }
      const delay = Math.min(1000 * 2 ** (attempt.current - 1), 60_000);
      retryTimer = setTimeout(() => void connect(), delay);
    }

    function resume() {
      if (cancelled || document.hidden || !waitingForTab) return;
      waitingForTab = false;
      void connect();
    }

    async function connect() {
      try {
        const token = await streamToken();

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/locations/stream`,
          {
            headers: { Authorization: `Bearer ${token}`, Accept: "text/event-stream" },
            signal: controller.signal,
            cache: "no-store",
          },
        );
        if (response.status === 401) {
          // Stale token: drop it so the next attempt asks for a fresh one.
          cachedToken = null;
        }
        if (!response.ok || !response.body) throw new Error(`stream ${response.status}`);

        attempt.current = 0;
        setStatus("live");

        const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
        let buffer = "";

        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buffer += value;

          // SSE frames are separated by a blank line. Anything before the last
          // separator is complete; the tail stays buffered.
          let separator = buffer.indexOf("\n\n");
          while (separator !== -1) {
            handleFrame(buffer.slice(0, separator));
            buffer = buffer.slice(separator + 2);
            separator = buffer.indexOf("\n\n");
          }
        }
        throw new Error("stream closed");
      } catch (error) {
        if (cancelled || controller.signal.aborted) return;
        retry();
        void error;
      }
    }

    function handleFrame(frame: string) {
      const data = frame
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).trim())
        .join("\n");
      // A heartbeat is a comment line, so it produces no data and lands here.
      if (!data) return;
      try {
        const location = JSON.parse(data) as LocationResponse;
        setByDevice((current) => {
          const previous = current.get(location.deviceCode);
          // Buffered replay arrives out of order: never let an older sample
          // overwrite a newer one on screen.
          if (previous && Date.parse(previous.ts) >= Date.parse(location.ts)) {
            return current;
          }
          const next = new Map(current);
          next.set(location.deviceCode, location);
          return next;
        });
      } catch {
        // A malformed frame is not worth dropping the connection over.
      }
    }

    document.addEventListener("visibilitychange", resume);
    window.addEventListener("online", resume);
    void connect();

    return () => {
      cancelled = true;
      controller.abort();
      if (retryTimer) clearTimeout(retryTimer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("online", resume);
    };
  }, []);

  return { byDevice, status };
}
