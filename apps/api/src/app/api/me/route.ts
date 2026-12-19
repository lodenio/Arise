import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute } from "@/lib/http";
import { getCurrentPlayer } from "@/services/authService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Returns the authenticated player's current Status profile. */
export async function GET(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const player = await getCurrentPlayer(userId);
    return apiSuccess({ player }, 200);
  });
}
