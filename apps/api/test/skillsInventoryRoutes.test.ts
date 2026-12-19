import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/services/skillsInventoryService", () => ({
  getPlayerSkills: vi.fn(),
  getPlayerInventory: vi.fn(),
  equipPlayerItem: vi.fn(),
}));

import { POST as equipPost } from "../src/app/api/inventory/equip/route";
import { GET as inventoryGet } from "../src/app/api/inventory/route";
import { GET as skillsGet } from "../src/app/api/skills/route";
import { signAccessToken } from "../src/lib/auth";
import * as service from "../src/services/skillsInventoryService";

describe("skills & inventory HTTP routes", () => {
  let token: string;

  beforeEach(async () => {
    vi.clearAllMocks();
    process.env.MONGODB_URI = "mongodb://127.0.0.1:27017/arise_test";
    process.env.JWT_ACCESS_SECRET = "test-access-secret-minimum-32-chars!";
    process.env.JWT_REFRESH_SECRET = "test-refresh-secret-minimum-32-chars";
    token = await signAccessToken("user-55", process.env.JWT_ACCESS_SECRET);
  });

  it("enforces Bearer auth on /api/skills, /api/inventory, and /api/inventory/equip", async () => {
    const r1 = await skillsGet(new Request("http://localhost:3001/api/skills"));
    const r2 = await inventoryGet(new Request("http://localhost:3001/api/inventory"));
    const r3 = await equipPost(
      new Request("http://localhost:3001/api/inventory/equip", { method: "POST" }),
    );
    expect([r1.status, r2.status, r3.status]).toEqual([401, 401, 401]);
  });

  it("returns skills and inventory for authenticated player", async () => {
    vi.mocked(service.getPlayerSkills).mockResolvedValueOnce({ skills: [] });
    vi.mocked(service.getPlayerInventory).mockResolvedValueOnce({ gold: 250, items: [] });

    const sRes = await skillsGet(
      new Request("http://localhost:3001/api/skills", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );
    expect(sRes.status).toBe(200);
    expect(service.getPlayerSkills).toHaveBeenCalledWith("user-55");

    const iRes = await inventoryGet(
      new Request("http://localhost:3001/api/inventory", {
        headers: { authorization: `Bearer ${token}` },
      }),
    );
    expect(iRes.status).toBe(200);
    await expect(iRes.json()).resolves.toEqual({ ok: true, data: { gold: 250, items: [] } });
  });

  it("validates equip payload and forwards to equipPlayerItem", async () => {
    const badRes = await equipPost(
      new Request("http://localhost:3001/api/inventory/equip", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ itemId: "", slot: "INVALID_SLOT" }),
      }),
    );
    expect(badRes.status).toBe(400);

    vi.mocked(service.equipPlayerItem).mockResolvedValueOnce({
      items: [],
      equippedItem: {
        id: "item-1",
        name: "RED KNIGHT'S HELMET",
        itemClass: "S",
        type: "ARMOR",
        description: "Helmet",
        effects: [],
        quantity: 1,
        equippedSlot: "HELMET",
      },
    });

    const goodRes = await equipPost(
      new Request("http://localhost:3001/api/inventory/equip", {
        method: "POST",
        headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
        body: JSON.stringify({ itemId: "item-1", slot: "HELMET" }),
      }),
    );
    expect(goodRes.status).toBe(200);
    expect(service.equipPlayerItem).toHaveBeenCalledWith("user-55", {
      itemId: "item-1",
      slot: "HELMET",
    });
  });
});
