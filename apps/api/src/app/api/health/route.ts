import { apiError, apiSuccess } from "@/lib/apiResponse";
import { pingDatabase } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * Health check endpoint verifying API liveness and MongoDB connectivity.
 */
export async function GET() {
  const dbHealth = await pingDatabase();
  if (!dbHealth.ok) {
    return apiError("DATABASE_UNAVAILABLE", "Database connection unavailable.", 503);
  }

  return apiSuccess({
    service: "arise-api",
    status: "ok",
    database: "connected",
    latencyMs: dbHealth.latencyMs,
  });
}
