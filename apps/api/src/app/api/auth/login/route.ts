import { LoginSchema } from "@arise/shared";
import { apiSuccess } from "@/lib/apiResponse";
import {
  authCredentialLimiter,
  corsPreflightResponse,
  enforceRateLimit,
  executeApiRoute,
  parseJsonBody,
} from "@/lib/http";
import { loginPlayer } from "@/services/authService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Authenticates an existing player and returns tokens + profile. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    enforceRateLimit(request, authCredentialLimiter, "auth:login");
    const input = await parseJsonBody(request, LoginSchema);
    const session = await loginPlayer(input);
    return apiSuccess(session, 200);
  });
}
