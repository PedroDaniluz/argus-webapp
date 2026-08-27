import "server-only";
import axios, { AxiosError, type AxiosRequestConfig } from "axios";
import { cookies } from "next/headers";

import { openSession, SESSION_COOKIE, type Session } from "@/lib/session";
import type { ApiError } from "@/lib/api/generated/model";

export function apiBaseUrl(): string {
  const url = process.env.API_URL;
  if (!url) throw new Error("API_URL is not set");
  return url.replace(/\/$/, "");
}

export async function currentSession(): Promise<Session | null> {
  const store = await cookies();
  return openSession(store.get(SESSION_COOKIE)?.value);
}

/** Carries the `ApiError` body the contract declares on every operation. */
export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiError,
  ) {
    super(body.message);
    this.name = "ApiRequestError";
  }
}

const instance = axios.create();

// Bearer from the session cookie. Endpoints that authenticate by payload simply
// run with no session and therefore no header.
instance.interceptors.request.use(async (config) => {
  config.baseURL = apiBaseUrl();
  const session = await currentSession();
  if (session) {
    config.headers.set("Authorization", `Bearer ${session.accessToken}`);
  }
  return config;
});

instance.interceptors.response.use(undefined, (error: AxiosError<ApiError>) => {
  const response = error.response;
  if (!response) return Promise.reject(error);
  return Promise.reject(
    new ApiRequestError(response.status, toApiError(response.status, response.data)),
  );
});

export const fetchServer = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const { data } = await instance.request<T>(config);
  return data;
};

export function toApiError(status: number, body: unknown): ApiError {
  const parsed = body as Partial<ApiError> | undefined;
  return {
    timestamp: parsed?.timestamp ?? new Date().toISOString(),
    status: parsed?.status ?? status,
    error: parsed?.error ?? "Error",
    message: parsed?.message ?? `HTTP ${status}`,
    path: parsed?.path ?? "",
    fields: parsed?.fields ?? {},
  };
}
