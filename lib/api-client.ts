import { getToken } from "./auth-token";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

interface ApiClientOptions extends RequestInit {
  skipAuth?: boolean;
}

/** Rejects if `work` has not finished in time, so a stuck request cannot leave a loader up forever. */
export function withTimeout<T>(work: Promise<T>, ms: number, message: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(message)), ms);
    work.then(
      (v) => { clearTimeout(timer); resolve(v); },
      (e) => { clearTimeout(timer); reject(e); },
    );
  });
}

export async function apiClient<T = unknown>(url: string, options: ApiClientOptions = {}): Promise<T> {
  const { skipAuth = false, ...fetchOptions } = options;
  const headers = new Headers(fetchOptions.headers);
  headers.set("Content-Type", "application/json");

  if (!skipAuth) {
    const jwt = await getToken();
    if (jwt) headers.set("Authorization", `Bearer ${jwt}`);
  }

  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(fetchOptions.method && fetchOptions.method !== "GET" ? 60_000 : 20_000), ...fetchOptions, headers });
  } catch (e) {
    if (e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError")) {
      throw new ApiError(0, "The server is taking too long to answer. If you were saving, refresh to see whether it went through.");
    }
    throw e;
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.error ?? "Request failed");
  }
  return response.json();
}
