import { EquipInventoryItemSchema } from "@arise/shared";
import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute, parseJsonBody } from "@/lib/http";
import { equipPlayerItem } from "@/services/skillsInventoryService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Equips or unequips an inventory item for the authenticated player. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const input = await parseJsonBody(request, EquipInventoryItemSchema);
    const data = await equipPlayerItem(userId, input);
    return apiSuccess(data, 200);
  });
}
