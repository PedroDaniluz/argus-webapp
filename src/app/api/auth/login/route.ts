import { NextResponse } from "next/server";

import { ApiRequestError } from "@/lib/api/http-server";
import { login } from "@/lib/api/generated/argus-server";
import { sealSession, SESSION_COOKIE, sessionCookieOptions } from "@/lib/session";
import { strings } from "@/lib/strings";

export async function POST(request: Request) {
  let email: unknown;
  let password: unknown;
  try {
    ({ email, password } = await request.json());
  } catch {
    return NextResponse.json(
      { message: strings.common.unexpectedError },
      { status: 400 },
    );
  }

  if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
    return NextResponse.json({ message: strings.common.requiredField }, { status: 400 });
  }

  try {
    const tokens = await login({ email, password });
    const response = NextResponse.json({ ok: true });
    response.cookies.set(
      SESSION_COOKIE,
      await sealSession({
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        accessExpiresAt: Date.now() + tokens.expiresIn * 1000,
      }),
      sessionCookieOptions,
    );
    return response;
  } catch (error) {
    if (error instanceof ApiRequestError && error.status === 401) {
      return NextResponse.json(
        { message: strings.login.invalidCredentials },
        { status: 401 },
      );
    }
    throw error;
  }
}
