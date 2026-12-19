import { NextResponse } from "next/server";
import type { ZodType } from "zod";
import { ApiHttpError, handleApiError } from "./apiResponse";
import { getAllowedOrigins, getServerEnv } from "./env";
import { createRateLimiter, getClientIp } from "./rateLimit";

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000;

/** Strict rate limiter for sensitive credential endpoints (login/register). */
export const authCredentialLimiter = createRateLimiter({
  windowMs: FIFTEEN_MINUTES_MS,
  maxRequests: 10,
});

/** Rate limiter for token refresh calls. */
export const authRefreshLimiter = createRateLimiter({
  windowMs: FIFTEEN_MINUTES_MS,
  maxRequests: 30,
});

type RateLimiterInstance = ReturnType<typeof createRateLimiter>;

/** Safely parses and Zod-validates a JSON request body. */
export async function parseJsonBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    throw new ApiHttpError("INVALID_JSON", "Malformed JSON request body.", 400);
  }

  return schema.parse(rawBody);
}

/** Enforces a rate limiter for the request's client IP + action bucket. */
export function enforceRateLimit(
  request: Request,
  limiter: RateLimiterInstance,
  bucketPrefix: string,
): void {
  const clientIp = getClientIp(request);
  const result = limiter.check(`${bucketPrefix}:${clientIp}`);
  if (!result.allowed) {
    throw new ApiHttpError(
      "RATE_LIMITED",
      "Too many requests. Please try again later.",
      429,
      undefined,
      {
        "Retry-After": String(result.retryAfterSeconds),
      },
    );
  }
}

/** Applies strict CORS headers when an allowed browser Origin header is present. */
export function applyCorsHeaders(request: Request, response: NextResponse): NextResponse {
  const origin = request.headers.get("origin");
  if (!origin) {
    return response;
  }

  try {
    const allowedOrigins = getAllowedOrigins(getServerEnv());
    if (allowedOrigins.includes(origin)) {
      response.headers.set("Access-Control-Allow-Origin", origin);
      response.headers.set("Access-Control-Allow-Methods", "GET,POST,PATCH,DELETE,OPTIONS");
      response.headers.set("Access-Control-Allow-Headers", "Content-Type,Authorization");
      response.headers.set("Vary", "Origin");
    }
  } catch {
    // Allow routes and tests without full env configuration to respond without crashing CORS
  }

  return response;
}

/** Standard CORS preflight OPTIONS response. */
export function corsPreflightResponse(request: Request): NextResponse {
  const response = new NextResponse(null, { status: 204 });
  return applyCorsHeaders(request, response);
}

/** Wraps an App Router handler with standardized error handling and CORS headers. */
export async function executeApiRoute(
  request: Request,
  handler: () => Promise<NextResponse>,
): Promise<NextResponse> {
  try {
    const response = await handler();
    return applyCorsHeaders(request, response);
  } catch (error) {
    return applyCorsHeaders(request, handleApiError(error));
  }
}
