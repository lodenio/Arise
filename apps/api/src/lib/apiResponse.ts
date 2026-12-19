import { NextResponse } from "next/server";
import { ZodError } from "zod";

export interface ApiErrorBody {
  ok: false;
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface ApiSuccessBody<T> {
  ok: true;
  data: T;
}

/**
 * Standardized error wrapper for App Router API routes.
 */
export class ApiHttpError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  readonly headers?: Record<string, string>;

  constructor(
    code: string,
    message: string,
    status: number,
    details?: unknown,
    headers?: Record<string, string>,
  ) {
    super(message);
    this.name = "ApiHttpError";
    this.code = code;
    this.status = status;
    this.details = details;
    this.headers = headers;
  }
}

export function apiSuccess<T>(
  data: T,
  status: number = 200,
  headers?: Record<string, string>,
): NextResponse<ApiSuccessBody<T>> {
  return NextResponse.json({ ok: true, data }, { status, ...(headers ? { headers } : {}) });
}

export function apiError(
  code: string,
  message: string,
  status: number,
  details?: unknown,
  headers?: Record<string, string>,
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      ok: false,
      error: {
        code,
        message,
        ...(details !== undefined ? { details } : {}),
      },
    },
    { status, ...(headers ? { headers } : {}) },
  );
}

/**
 * Converts known domain/validation errors into safe HTTP JSON responses
 * without leaking internal stack traces or database strings.
 */
export function handleApiError(error: unknown): NextResponse<ApiErrorBody> {
  if (error instanceof ApiHttpError) {
    return apiError(error.code, error.message, error.status, error.details, error.headers);
  }

  if (error instanceof ZodError) {
    return apiError("VALIDATION_ERROR", "Invalid request payload.", 400, error.flatten());
  }

  console.error("[arise-api] Unhandled API error:", error);
  return apiError("INTERNAL_ERROR", "An unexpected server error occurred.", 500);
}
