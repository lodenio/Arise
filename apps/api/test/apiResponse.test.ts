import { describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { ApiHttpError, apiError, apiSuccess, handleApiError } from "../src/lib/apiResponse";

describe("API response helpers", () => {
  it("formats success payloads consistently", async () => {
    const response = apiSuccess({ status: "ok" }, 201);
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      data: { status: "ok" },
    });
  });

  it("formats explicit error responses", async () => {
    const response = apiError("UNAUTHORIZED", "Token expired", 401);
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Token expired",
      },
    });
  });

  it("maps ZodError and hides internal Error details", async () => {
    const parsed = z.object({ count: z.number() }).safeParse({ count: "bad" });
    if (parsed.success) {
      throw new Error("Expected parse failure");
    }

    const validationRes = handleApiError(parsed.error);
    expect(validationRes.status).toBe(400);
    const validationBody = await validationRes.json();
    expect(validationBody.ok).toBe(false);
    expect(validationBody.error.code).toBe("VALIDATION_ERROR");

    const httpRes = handleApiError(new ApiHttpError("CONFLICT", "Already exists", 409));
    expect(httpRes.status).toBe(409);

    const consoleSpy = vi.spyOn(console, "error").mockImplementation(() => {});
    const unknownRes = handleApiError(new Error("secret mongo password leak"));
    expect(unknownRes.status).toBe(500);
    const unknownBody = await unknownRes.json();
    expect(unknownBody.error.message).toBe("An unexpected server error occurred.");
    consoleSpy.mockRestore();
  });
});
