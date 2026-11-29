import { redactPath, type RequestInterceptor, type ResponseInterceptor } from "./client";

export const withApiKey =
  (apiKey: string | undefined): RequestInterceptor =>
  (request) => {
    if (apiKey) request.init.headers.set("x-api-key", apiKey);
    return request;
  };

export const withTimeout =
  (ms: number): RequestInterceptor =>
  (request) => {
    // A request that brings its own signal (e.g. a long export) keeps its own limit.
    request.init.signal ??= AbortSignal.timeout(ms);
    return request;
  };

export const withRequestId: RequestInterceptor = (request) => {
  request.init.headers.set("x-request-id", crypto.randomUUID());
  return request;
};

/** Warns about slow calls. The two halves share start times without touching the request. */
export function slowRequestLogger(thresholdMs: number): { request: RequestInterceptor; response: ResponseInterceptor } {
  const startedAt = new WeakMap<object, number>();
  return {
    request: (request) => {
      startedAt.set(request.init, performance.now());
      return request;
    },
    response: (response, request) => {
      const started = startedAt.get(request.init);
      const elapsed = started === undefined ? 0 : Math.round(performance.now() - started);
      if (elapsed > thresholdMs) console.warn(`[api] ${redactPath(request.url.pathname)} took ${elapsed}ms (${response.status})`);
      return response;
    },
  };
}
