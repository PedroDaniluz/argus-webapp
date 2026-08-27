import { NextResponse } from "next/server";

import { currentSession } from "@/lib/api/http-server";

/**
 * Hands the current access token to the browser so it can open the SSE stream
 * straight at the API.
 *
 * The stream is the one place the token has to reach client JavaScript: the API
 * authenticates `/api/**` with an `Authorization` header, the native
 * `EventSource` cannot send headers, and proxying a long-lived SSE connection
 * through a serverless Route Handler is exactly what the spec rules out.
 *
 * So the token is fetched at connect time and kept in memory only, never in
 * `localStorage` and never in the URL. The better long-term fix is cookie auth
 * on the stream endpoint with the API and the app sharing a parent domain,
 * which removes this handler entirely.
 */
export async function GET() {
  const session = await currentSession();
  if (!session) {
    return NextResponse.json({ message: "unauthenticated" }, { status: 401 });
  }
  return NextResponse.json(
    { token: session.accessToken, expiresAt: session.accessExpiresAt },
    { headers: { "Cache-Control": "no-store" } },
  );
}
