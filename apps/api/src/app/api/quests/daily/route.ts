import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute } from "@/lib/http";
import { getDailyQuestState } from "@/services/progressionService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Fetches today's active/unread Daily Quest or auto-rolls a fresh one if expired. */
export async function GET(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const state = await getDailyQuestState(userId);
    return apiSuccess(state, 200);
  });
}
