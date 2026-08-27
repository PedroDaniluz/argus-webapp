import axios, { AxiosError, type AxiosRequestConfig } from "axios";

import type { ApiError } from "@/lib/api/generated/model";
import { strings } from "@/lib/strings";

/** Carries the `ApiError` body the contract declares on every operation. */
export class BrowserApiError extends Error {
  constructor(
    readonly status: number,
    readonly body: ApiError,
  ) {
    super(body.message);
    this.name = "BrowserApiError";
  }
}

// Everything is relative to /api/proxy, the Route Handler that injects the
// Bearer token server-side, so the token never reaches the bundle.
const instance = axios.create({ baseURL: "/api/proxy" });

instance.interceptors.response.use(undefined, (error: AxiosError<ApiError>) => {
  const response = error.response;
  if (!response) return Promise.reject(error);
  const body = response.data;
  return Promise.reject(
    new BrowserApiError(response.status, {
      timestamp: body?.timestamp ?? new Date().toISOString(),
      status: body?.status ?? response.status,
      error: body?.error ?? "Error",
      message: body?.message ?? `HTTP ${response.status}`,
      path: body?.path ?? "",
      fields: body?.fields ?? {},
    }),
  );
});

export const fetchBrowser = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const { data } = await instance.request<T>(config);
  return data;
};

/**
 * The API reports validation failures in `fields`, keyed by property name, so a
 * bad `code` says what is wrong with `code` instead of a generic line.
 */
export function errorMessage(caught: unknown): string {
  if (caught instanceof BrowserApiError) {
    return Object.values(caught.body.fields ?? {})[0] ?? caught.body.message;
  }
  if (caught instanceof Error) return caught.message;
  return strings.common.unexpectedError;
}
