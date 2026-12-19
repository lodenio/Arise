import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute } from "@/lib/http";
import { getPlayerInventory } from "@/services/skillsInventoryService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Returns the authenticated player's Inventory items and Gold balance. */
export async function GET(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const data = await getPlayerInventory(userId);
    return apiSuccess(data, 200);
  });
}
