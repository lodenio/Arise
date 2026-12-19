import { ClaimQuestRewardSchema } from "@arise/shared";
import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute, parseJsonBody } from "@/lib/http";
import { claimDailyQuestRewards } from "@/services/progressionService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Atomically accepts or refuses rewards for a completed Daily Quest. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const input = await parseJsonBody(request, ClaimQuestRewardSchema);
    const result = await claimDailyQuestRewards(userId, input);
    return apiSuccess(result, 200);
  });
}
