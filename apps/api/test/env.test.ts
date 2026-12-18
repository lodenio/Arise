import { describe, expect, it } from "vitest";
import { getAllowedOrigins, parseServerEnv } from "../src/lib/env";

const VALID_ENV = {
  NODE_ENV: "development",
  MONGODB_URI: "mongodb://127.0.0.1:27017/arise",
  JWT_ACCESS_SECRET: "a".repeat(32),
  JWT_REFRESH_SECRET: "b".repeat(32),
  CORS_ALLOWED_ORIGINS: "http://localhost:8081, http://localhost:19006",
};

describe("server env validation", () => {
  it("parses valid server env and normalizes allowed CORS origins", () => {
    const parsed = parseServerEnv(VALID_ENV);
    expect(parsed.NODE_ENV).toBe("development");
    expect(getAllowedOrigins(parsed)).toEqual([
      "http://localhost:8081",
      "http://localhost:19006",
    ]);
  });

  it("rejects non-mongodb URIs", () => {
    expect(() =>
      parseServerEnv({
        ...VALID_ENV,
        MONGODB_URI: "postgres://localhost:5432/arise",
      }),
    ).toThrow();
  });

  it("rejects short or identical JWT secrets", () => {
    expect(() =>
      parseServerEnv({
        ...VALID_ENV,
        JWT_ACCESS_SECRET: "too-short",
      }),
    ).toThrow();

    expect(() =>
      parseServerEnv({
        ...VALID_ENV,
        JWT_REFRESH_SECRET: VALID_ENV.JWT_ACCESS_SECRET,
      }),
    ).toThrow("JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct values");
  });
});
