/**
 * Session cookie.
 *
 * The API tokens never reach JavaScript: they live in an httpOnly cookie that
 * only Route Handlers and Server Components can read. A token readable by JS is
 * exfiltrable through any XSS, and this panel carries position tracking of
 * identifiable people.
 *
 * The payload is signed, not encrypted. Signing stops tampering; confidentiality
 * comes from httpOnly plus TLS.
 */
import "server-only";

export const SESSION_COOKIE = "argus_session";

export interface Session {
  accessToken: string;
  refreshToken: string;
  /** Epoch millis when the access token stops being accepted. */
  accessExpiresAt: number;
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  /** Matches the refresh token lifetime on the API. */
  maxAge: 60 * 60 * 24 * 7,
} as const;

function secret(): string {
  const value = process.env.AUTH_COOKIE_SECRET;
  if (!value) {
    throw new Error("AUTH_COOKIE_SECRET is not set");
  }
  return value;
}

const encoder = new TextEncoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(value: string): Uint8Array<ArrayBuffer> {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(padded.padEnd(Math.ceil(padded.length / 4) * 4, "="));
  // Backed by a plain ArrayBuffer on purpose: `crypto.subtle` wants a
  // `BufferSource`, and the default `ArrayBufferLike` does not satisfy it.
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function signingKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function sealSession(session: Session): Promise<string> {
  const payload = toBase64Url(encoder.encode(JSON.stringify(session)));
  const signature = await crypto.subtle.sign(
    "HMAC",
    await signingKey(),
    encoder.encode(payload),
  );
  return `${payload}.${toBase64Url(new Uint8Array(signature))}`;
}

/** Returns null for anything that does not verify. Never throws on bad input. */
export async function openSession(value: string | undefined): Promise<Session | null> {
  if (!value) return null;
  const separator = value.lastIndexOf(".");
  if (separator <= 0) return null;

  const payload = value.slice(0, separator);
  const signature = value.slice(separator + 1);

  let verified: boolean;
  try {
    verified = await crypto.subtle.verify(
      "HMAC",
      await signingKey(),
      fromBase64Url(signature),
      encoder.encode(payload),
    );
  } catch {
    return null;
  }
  if (!verified) return null;

  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (
      typeof parsed?.accessToken !== "string" ||
      typeof parsed?.refreshToken !== "string" ||
      typeof parsed?.accessExpiresAt !== "number"
    ) {
      return null;
    }
    return parsed as Session;
  } catch {
    return null;
  }
}

/** A minute of slack so a request in flight does not land on an expired token. */
export function isAccessExpiring(session: Session, skewMs = 60_000): boolean {
  return session.accessExpiresAt - skewMs <= Date.now();
}

export interface AccessClaims {
  sub: string;
  email: string;
  role: "ADMIN" | "OPERATOR" | "VIEWER";
}

/**
 * Reads the claims without verifying the signature. That is deliberate: the API
 * is the only party that decides whether a token is good. This is used purely to
 * decide what to render, never to grant anything.
 */
export function decodeAccessClaims(accessToken: string): AccessClaims | null {
  const payload = accessToken.split(".")[1];
  if (!payload) return null;
  try {
    const parsed = JSON.parse(new TextDecoder().decode(fromBase64Url(payload)));
    if (typeof parsed?.sub !== "string" || typeof parsed?.role !== "string") return null;
    return { sub: parsed.sub, email: parsed.email ?? "", role: parsed.role };
  } catch {
    return null;
  }
}
