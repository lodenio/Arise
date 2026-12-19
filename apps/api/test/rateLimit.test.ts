import { describe, expect, it } from "vitest";
import { createRateLimiter, getClientIp } from "../src/lib/rateLimit";

describe("rate limiter", () => {
  it("allows requests within window and blocks excess attempts with retryAfterSeconds", () => {
    const limiter = createRateLimiter({ windowMs: 60_000, maxRequests: 3 });

    expect(limiter.check("ip-1", 1000)).toEqual({
      allowed: true,
      remaining: 2,
      retryAfterSeconds: 0,
    });
    expect(limiter.check("ip-1", 2000).allowed).toBe(true);
    expect(limiter.check("ip-1", 3000)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });

    const blocked = limiter.check("ip-1", 4000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(57);

    // After the sliding window passes, requests are allowed again
    expect(limiter.check("ip-1", 62_000).allowed).toBe(true);
  });

  it("extracts client IP safely from forwarding headers", () => {
    const req = new Request("http://localhost:3001/api/auth/login", {
      headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" },
    });
    expect(getClientIp(req)).toBe("203.0.113.10");

    const fallbackReq = new Request("http://localhost:3001/api/auth/login");
    expect(getClientIp(fallbackReq)).toBe("unknown");
  });
});
