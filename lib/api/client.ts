import type { z } from "zod";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
    readonly details?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export type ApiRequest = { url: URL; init: RequestInit & { headers: Headers } };
export type RequestInterceptor = (request: ApiRequest) => ApiRequest | Promise<ApiRequest>;
export type ResponseInterceptor = (response: Response, request: ApiRequest) => Response | Promise<Response>;

export type QueryValue = string | number | boolean | readonly string[] | null | undefined;
export type Query = Record<string, QueryValue>;

/** `headers` are per call (e.g. who is acting); interceptors can still add or override. */
type RequestOptions<T> = { query?: Query; schema: z.ZodType<T>; signal?: AbortSignal; headers?: HeadersInit };
type BodyOptions<T> = RequestOptions<T> & { body: unknown };
type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

/** Invite and reset tokens travel in paths (`/auth/tokens/<token>`); this keeps them out of logs and error messages. */
export const redactPath = (pathname: string) => pathname.replace(/\/(tokens|invite|reset-password)\/(?!(?:accept|resend)(?:\/|$))[^/]+/g, "/$1/***");

/** Lists become comma-separated; empty values are left out. */
export function buildUrl(baseUrl: string, path: string, query: Query = {}): URL {
  const url = new URL(`${baseUrl.replace(/\/$/, "")}/${path.replace(/^\//, "")}`);
  for (const [key, value] of Object.entries(query)) {
    const serialized = Array.isArray(value) ? value.join(",") : value;
    if (serialized !== undefined && serialized !== null && serialized !== "") url.searchParams.set(key, String(serialized));
  }
  return url;
}

async function toApiError(response: Response): Promise<ApiError> {
  const body: unknown = await response.json().catch(() => null);
  const error = typeof body === "object" && body && "error" in body ? (body.error as Record<string, unknown>) : null;
  const message = typeof error?.message === "string" ? error.message : `Request failed with status ${response.status}`;
  const code = typeof error?.code === "string" ? error.code : "http_error";
  return new ApiError(response.status, code, message, error?.details);
}

function toNetworkError(error: unknown, url: URL): ApiError {
  if (error instanceof DOMException && (error.name === "TimeoutError" || error.name === "AbortError")) {
    return new ApiError(504, "timeout", `The API did not respond in time (${redactPath(url.pathname)})`);
  }
  return new ApiError(503, "unreachable", `The API is unreachable (${url.origin})`);
}

/** Small fetch client: interceptors run in order, responses are validated against a zod schema. */
export function createApiClient({ baseUrl, fetcher = fetch }: { baseUrl: string; fetcher?: typeof fetch }) {
  const requestInterceptors: RequestInterceptor[] = [];
  const responseInterceptors: ResponseInterceptor[] = [];

  async function request<T>(method: Method, path: string, { query, schema, signal, body, headers: extra }: RequestOptions<T> & { body?: unknown }): Promise<T> {
    const headers = new Headers(extra);
    headers.set("Accept", "application/json");
    if (body !== undefined) headers.set("Content-Type", "application/json");
    let request: ApiRequest = {
      url: buildUrl(baseUrl, path, query),
      init: { method, headers, signal, body: body === undefined ? undefined : JSON.stringify(body) },
    };
    for (const intercept of requestInterceptors) request = await intercept(request);

    let response: Response;
    try {
      response = await fetcher(request.url, request.init);
    } catch (error) {
      throw toNetworkError(error, request.url);
    }
    for (const intercept of responseInterceptors) response = await intercept(response, request);
    if (!response.ok) throw await toApiError(response);

    // 204 No Content (e.g. a delete) has no body to read.
    const payload: unknown = response.status === 204 ? undefined : await response.json();
    const parsed = schema.safeParse(payload);
    if (!parsed.success) throw new ApiError(502, "invalid_response", `Unexpected response from ${redactPath(request.url.pathname)}`, parsed.error.issues);
    return parsed.data;
  }

  return {
    get: <T>(path: string, options: RequestOptions<T>) => request("GET", path, options),
    post: <T>(path: string, options: BodyOptions<T>) => request("POST", path, options),
    put: <T>(path: string, options: BodyOptions<T>) => request("PUT", path, options),
    patch: <T>(path: string, options: BodyOptions<T>) => request("PATCH", path, options),
    delete: <T>(path: string, options: RequestOptions<T>) => request("DELETE", path, options),
    interceptors: {
      request: { use: (interceptor: RequestInterceptor) => void requestInterceptors.push(interceptor) },
      response: { use: (interceptor: ResponseInterceptor) => void responseInterceptors.push(interceptor) },
    },
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;
