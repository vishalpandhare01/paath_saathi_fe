export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000/api"
).replace(/\/+$/, "");

export const DEFAULT_AS_OF_TIMESTAMP =
  process.env.NEXT_PUBLIC_AS_OF_TIMESTAMP ?? "2026-10-06T12:00:00+05:30";
