import { defineConfig } from "orval";

/**
 * Two targets from one contract.
 *
 * The app reaches the API from two places with different auth, so each gets its
 * own generated client over the same models:
 *
 *   server  - Server Components and Route Handlers. Bearer read from the session
 *             cookie, absolute URL to the API.
 *   browser - Client Components, as TanStack Query hooks. Relative to `/api/proxy`,
 *             the Route Handler that injects the token so it never reaches the bundle.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */
const trimContract = (spec: any) => {
  // The base URL comes from the mutators, not the contract. Dropping this keeps
  // the committed snapshot free of the port it happened to be fetched from.
  delete spec.servers;
  // SSE is a long-lived connection; a generated one-shot fetch cannot model it.
  // The stream stays hand-written in modules/dashboard/use-location-stream.ts.
  delete spec.paths?.["/api/locations/stream"];
  // Ingestion is the firmware's endpoint, authenticated by X-Device-Key. The
  // dashboard never calls it, so it has no business in the browser client.
  delete spec.paths?.["/api/ingest/locations"];
  // Orval emits every schema under `components`, referenced or not. Drop the
  // ones the two paths above left behind, or they land as dead model files.
  for (const orphan of [
    "SseEmitter",
    "IngestLocationsRequest",
    "IngestLocationsResponse",
    "LocationSample",
  ]) {
    delete spec.components?.schemas?.[orphan];
  }
  // springdoc writes a nullable $ref as { type: "null", $ref: ... }, which reads
  // as "is a Location AND is null". Rewrite to the anyOf form 3.1 actually means,
  // otherwise the generated type loses the `| null`.
  for (const schema of Object.values(spec.components?.schemas ?? {}) as any[]) {
    for (const [name, prop] of Object.entries(schema?.properties ?? {}) as [
      string,
      any,
    ][]) {
      if (prop?.$ref && prop?.type === "null") {
        schema.properties[name] = {
          anyOf: [{ $ref: prop.$ref }, { type: "null" }],
        };
      }
    }
  }
  return spec;
};

/** Reads the contract straight off the API. Point ARGUS_OPENAPI elsewhere to override. */
const input = {
  target: process.env.ARGUS_OPENAPI ?? "http://localhost:8080/v3/api-docs",
  override: { transformer: trimContract },
};

const output = {
  mode: "split",
  schemas: "./src/lib/api/generated/model",
  httpClient: "axios",
  prettier: true,
  override: {
    fetch: {
      // The mutators unwrap to `response.data` and let axios reject on non-2xx,
      // so `await listDevices()` is already `DeviceResponse[]` and the typed
      // ApiError shows up where it belongs: the catch.
      includeHttpResponseReturnType: false,
    },
  },
} as const;

export default defineConfig({
  server: {
    input,
    output: {
      ...output,
      target: "./src/lib/api/generated/argus-server.ts",
      client: "axios-functions",
      clean: true,
      override: {
        ...output.override,
        mutator: { path: "./src/lib/api/http-server.ts", name: "fetchServer" },
      },
    },
  },
  browser: {
    input,
    output: {
      ...output,
      target: "./src/lib/api/generated/argus-browser.ts",
      client: "react-query",
      override: {
        ...output.override,
        mutator: { path: "./src/lib/api/http-browser.ts", name: "fetchBrowser" },
        operations: {
          // Keyset pagination: each page hands back the cursor for the next one
          // through the same `to` parameter.
          getLocationHistory: {
            query: { useInfinite: true, useInfiniteQueryParam: "to" },
          },
        },
      },
    },
  },
});
