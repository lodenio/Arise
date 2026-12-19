import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute } from "@/lib/http";
import { getPlayerSkills } from "@/services/skillsInventoryService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Returns the authenticated player's Passive and Active skills. */
export async function GET(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const data = await getPlayerSkills(userId);
    return apiSuccess(data, 200);
  });
}
