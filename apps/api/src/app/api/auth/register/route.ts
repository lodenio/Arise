import { RegisterPlayerSchema } from "@arise/shared";
import { apiSuccess } from "@/lib/apiResponse";
import {
  authCredentialLimiter,
  corsPreflightResponse,
  enforceRateLimit,
  executeApiRoute,
  parseJsonBody,
} from "@/lib/http";
import { registerPlayer } from "@/services/authService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Registers a new player account and returns tokens + starter profile. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    enforceRateLimit(request, authCredentialLimiter, "auth:register");
    const input = await parseJsonBody(request, RegisterPlayerSchema);
    const session = await registerPlayer(input);
    return apiSuccess(session, 201);
  });
}
