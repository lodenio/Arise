import type { Skill } from "@arise/shared";
import { describe, expect, it, vi } from "vitest";
import {
  formatManaCost,
  formatSkillLevel,
  groupSkillsByType,
} from "../src/features/skills/skillsUtils";
import { createAriseApiClient } from "../src/services/api/client";
import { createMemoryStorageAdapter, createTokenStore } from "../src/services/api/tokenStore";

const SAMPLE_SKILLS: Skill[] = [
  {
    id: "s1",
    name: "MUSCULARITY",
    type: "PASSIVE",
    level: 1,
    isMaxLevel: false,
    manaCost: 0,
    description: ["Hypertrophy boost."],
    effects: ["+5% XP"],
  },
  {
    id: "s2",
    name: "BLOODLUST",
    type: "ACTIVE",
    level: 1,
    isMaxLevel: false,
    manaCost: 100,
    description: ["Intimidates targets."],
    effects: ["All stats -50%"],
  },
  {
    id: "s3",
    name: "TENACITY",
    type: "PASSIVE",
    level: 10,
    isMaxLevel: true,
    manaCost: 0,
    description: ["Damage reduction."],
    effects: ["-50% fatigue"],
  },
];

describe("Skills screen helpers & API bindings", () => {
  it("groups skills into PASSIVE and ACTIVE and formats rank/mana labels", () => {
    const grouped = groupSkillsByType(SAMPLE_SKILLS);
    expect(grouped.passive.map((s) => s.name)).toEqual(["MUSCULARITY", "TENACITY"]);
    expect(grouped.active.map((s) => s.name)).toEqual(["BLOODLUST"]);

    expect(formatSkillLevel({ level: 1, isMaxLevel: false })).toBe("Lv.1");
    expect(formatSkillLevel({ level: 10, isMaxLevel: true })).toBe("MAX");
    expect(formatManaCost(0)).toBe("PASSIVE (0 MANA)");
    expect(formatManaCost(100)).toBe("100 MANA");
  });

  it("fetches skills and inventory via createAriseApiClient", async () => {
    const store = createTokenStore(Promise.resolve(createMemoryStorageAdapter()));
    await store.setTokens({ accessToken: "acc", refreshToken: "ref" });

    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, data: { skills: SAMPLE_SKILLS } }), {
          status: 200,
        }),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: true, data: { gold: 300, items: [] } }), { status: 200 }),
      );

    const client = createAriseApiClient({
      baseUrl: "http://127.0.0.1:3001",
      tokenStore: store,
      fetchImpl: fetchMock,
    });

    const skillsRes = await client.getSkills();
    expect(skillsRes.skills).toHaveLength(3);

    const invRes = await client.getInventory();
    expect(invRes.gold).toBe(300);
  });
});
