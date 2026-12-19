import { z } from "zod";
import { apiSuccess } from "@/lib/apiResponse";
import {
  authRefreshLimiter,
  corsPreflightResponse,
  enforceRateLimit,
  executeApiRoute,
  parseJsonBody,
} from "@/lib/http";
import { refreshSession } from "@/services/authService";

export const dynamic = "force-dynamic";

const RefreshBodySchema = z.object({
  refreshToken: z.string().min(1, "Refresh token is required."),
});

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Exchanges a valid refresh token for a fresh token pair. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    enforceRateLimit(request, authRefreshLimiter, "auth:refresh");
    const { refreshToken } = await parseJsonBody(request, RefreshBodySchema);
    const tokens = await refreshSession(refreshToken);
    return apiSuccess({ tokens }, 200);
  });
}
