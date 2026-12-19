import { AllocateStatPointsSchema } from "@arise/shared";
import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute, parseJsonBody } from "@/lib/http";
import { allocatePlayerStat } from "@/services/progressionService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Allocates available stat points to one of the player's five core attributes. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const input = await parseJsonBody(request, AllocateStatPointsSchema);
    const result = await allocatePlayerStat(userId, input);
    return apiSuccess(result, 200);
  });
}
