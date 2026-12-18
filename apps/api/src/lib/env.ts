import { z } from "zod";

const ServerEnvSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    MONGODB_URI: z
      .string()
      .trim()
      .min(1, "MONGODB_URI is required")
      .refine(
        (uri) => uri.startsWith("mongodb://") || uri.startsWith("mongodb+srv://"),
        "MONGODB_URI must use mongodb:// or mongodb+srv://",
      ),
    JWT_ACCESS_SECRET: z
      .string()
      .min(32, "JWT_ACCESS_SECRET must be at least 32 characters long"),
    JWT_REFRESH_SECRET: z
      .string()
      .min(32, "JWT_REFRESH_SECRET must be at least 32 characters long"),
    CORS_ALLOWED_ORIGINS: z.string().default("http://localhost:8081,http://localhost:19006"),
  })
  .refine((env) => env.JWT_ACCESS_SECRET !== env.JWT_REFRESH_SECRET, {
    message: "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be distinct values",
    path: ["JWT_REFRESH_SECRET"],
  });

export type ServerEnv = z.infer<typeof ServerEnvSchema>;

/**
 * Parses and validates server environment variables without mutating global state.
 */
export function parseServerEnv(rawEnv: Record<string, string | undefined>): ServerEnv {
  return ServerEnvSchema.parse(rawEnv);
}

let cachedEnv: ServerEnv | null = null;

/**
 * Lazily validates and caches server environment variables at runtime.
 */
export function getServerEnv(): ServerEnv {
  if (!cachedEnv) {
    cachedEnv = parseServerEnv(process.env);
  }
  return cachedEnv;
}

/**
 * Parses allowed CORS origins as a normalized array.
 */
export function getAllowedOrigins(env: Pick<ServerEnv, "CORS_ALLOWED_ORIGINS">): string[] {
  return env.CORS_ALLOWED_ORIGINS.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}
