import { getJWT } from "./jwt";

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

export async function apiClient<T = unknown>(
  url: string,
  options: ApiClientOptions = {},
): Promise<T> {
  const { skipAuth = false, ...fetchOptions } = options;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...Object.fromEntries(
      new Headers(fetchOptions.headers).entries(),
    ),
  };

  if (!skipAuth) {
    const jwt = getJWT();
    if (jwt) {
      headers["Authorization"] = `Bearer ${jwt}`;
    }
  }

  const response = await fetch(url, { ...fetchOptions, headers });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new ApiError(response.status, body.error ?? "Request failed");
  }

  return response.json();
}
