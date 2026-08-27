import { NextResponse } from "next/server";

import { apiBaseUrl, currentSession } from "@/lib/api/http-server";

/**
 * Injects the Bearer token into calls made from Client Components.
 *
 * Everything interactive in `modules/` talks to the API through here, so the
 * token never has to exist in the browser bundle. Long-lived streams do NOT go
 * through this handler — see `app/api/auth/stream-token/route.ts`.
 */
async function forward(request: Request, context: RouteContext<"/api/proxy/[...path]">) {
  const session = await currentSession();
  if (!session) {
    return NextResponse.json({ message: "unauthenticated" }, { status: 401 });
  }

  const { path } = await context.params;
  const search = new URL(request.url).search;
  const target = `${apiBaseUrl()}/${path.map(encodeURIComponent).join("/")}${search}`;

  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.text();

  const response = await fetch(target, {
    method: request.method,
    headers: {
      Authorization: `Bearer ${session.accessToken}`,
      ...(request.headers.get("content-type")
        ? { "Content-Type": request.headers.get("content-type") as string }
        : {}),
    },
    body,
    cache: "no-store",
  });

  // Pass the API payload through untouched: the error shape is already the
  // contract the client code reads.
  return new NextResponse(response.body, {
    status: response.status,
    headers: {
      "Content-Type": response.headers.get("content-type") ?? "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export const GET = forward;
export const POST = forward;
export const PATCH = forward;
export const PUT = forward;
export const DELETE = forward;
