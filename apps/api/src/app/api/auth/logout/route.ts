import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute } from "@/lib/http";
import { logoutPlayer } from "@/services/authService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Revokes all active refresh tokens for the authenticated player. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    await logoutPlayer(userId);
    return apiSuccess({ loggedOut: true }, 200);
  });
}
