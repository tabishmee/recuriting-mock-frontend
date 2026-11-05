import "server-only";
import { createApiClient } from "./client";
import { slowRequestLogger, withApiKey, withRequestId, withTimeout } from "./interceptors";

const DEFAULT_BASE_URL = "http://localhost:4000/api/v1";

const baseUrl = process.env.API_BASE_URL ?? DEFAULT_BASE_URL;

/** The backend API, called from the server only so the key never reaches the browser. */
export const api = createApiClient({ baseUrl });

/** True when the backend answers its health check (never cached). */
export async function isApiHealthy(): Promise<boolean> {
  try {
    const response = await fetch(new URL("/health", baseUrl), { cache: "no-store", signal: AbortSignal.timeout(3_000) });
    return response.ok;
  } catch {
    return false;
  }
}

const slowRequests = slowRequestLogger(2_000);

api.interceptors.request.use(withApiKey(process.env.API_KEY));
api.interceptors.request.use(withRequestId);
api.interceptors.request.use(withTimeout(15_000));
api.interceptors.request.use(slowRequests.request);
api.interceptors.response.use(slowRequests.response);
