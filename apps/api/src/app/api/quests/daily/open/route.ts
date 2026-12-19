import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute } from "@/lib/http";
import { openDailyQuest } from "@/services/progressionService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Marks an UNREAD Daily Quest as ACTIVE when opened by the player. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const state = await openDailyQuest(userId);
    return apiSuccess(state, 200);
  });
}
