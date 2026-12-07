import { API_BASE_URL } from "./config";
import { ApiError, type ApiErrorDetails } from "@/types/upskill";

export { ApiError };

export interface ApiRequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  coachId?: string;
  asOf?: string;
  query?: Record<string, string | undefined>;
  signal?: AbortSignal;
}

function buildUrl(
  path: string,
  options?: Pick<ApiRequestOptions, "asOf" | "query">
): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const url = new URL(`${API_BASE_URL}${normalizedPath}`);

  if (options?.asOf) {
    url.searchParams.set("as_of", options.asOf);
  }

  if (options?.query) {
    for (const [key, value] of Object.entries(options.query)) {
      if (value !== undefined && value !== "") {
        url.searchParams.set(key, value);
      }
    }
  }

  return url.toString();
}

function extractErrorMessage(
  status: number,
  details: ApiErrorDetails | undefined
): string {
  if (details?.detail && typeof details.detail === "string") {
    return details.detail;
  }
  if (details && typeof details === "object") {
    const firstKey = Object.keys(details)[0];
    if (firstKey) {
      const value = details[firstKey];
      if (Array.isArray(value) && typeof value[0] === "string") {
        return `${firstKey}: ${value[0]}`;
      }
      if (typeof value === "string") {
        return value;
      }
    }
  }
  return `Request failed with status ${status}`;
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { method = "GET", body, coachId, asOf, query, signal } = options;
  const url = buildUrl(path, { asOf, query });

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (coachId) {
    headers["X-Coach-Id"] = coachId;
  }

  let response: Response;
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw err;
    }
    throw new ApiError(
      0,
      "Unable to reach the Upskill API server. Check that Django is running and CORS is configured."
    );
  }

  const contentType = response.headers.get("content-type") ?? "";
  let parsedBody: unknown = undefined;

  if (contentType.includes("application/json")) {
    try {
      parsedBody = await response.json();
    } catch {
      parsedBody = undefined;
    }
  }

  if (!response.ok) {
    const details =
      parsedBody && typeof parsedBody === "object"
        ? (parsedBody as ApiErrorDetails)
        : undefined;
    throw new ApiError(
      response.status,
      extractErrorMessage(response.status, details),
      details
    );
  }

  return parsedBody as T;
}
