"use client";

import { useEffect, useRef, useState } from "react";

import type { LocationResponse } from "@/lib/api/generated/model";

export type StreamStatus = "connecting" | "live" | "reconnecting" | "offline";

/**
 * Opens the position stream straight at the API.
 *
 * Not through a Route Handler: SSE is a long-lived connection and serverless
 * functions bill by duration and die on their timeout. The connection has to
 * bypass Next entirely.
 *
 * The native `EventSource` cannot send an `Authorization` header, so this reads
 * the SSE framing off a `fetch` body instead. The access token is fetched at
 * connect time and held in memory for the life of the connection only.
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

    async function connect() {
      try {
        const auth = await fetch("/api/auth/stream-token", { cache: "no-store" });
        if (!auth.ok) throw new Error("no token");
        const { token } = await auth.json();

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/locations/stream`,
          {
            headers: { Authorization: `Bearer ${token}`, Accept: "text/event-stream" },
            signal: controller.signal,
            cache: "no-store",
          },
        );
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
        attempt.current += 1;
        setStatus(attempt.current > 3 ? "offline" : "reconnecting");
        // Backoff capped at 15s: a field device coming back should not wait long.
        const delay = Math.min(1000 * 2 ** (attempt.current - 1), 15_000);
        retryTimer = setTimeout(connect, delay);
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

    void connect();

    return () => {
      cancelled = true;
      controller.abort();
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, []);

  return { byDevice, status };
}
