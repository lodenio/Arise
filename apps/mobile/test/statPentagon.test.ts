import { StatKeySchema } from "@arise/shared";
import { describe, expect, it } from "vitest";
import {
  getLinkedStats,
  getPentagonNodes,
  isBlockedSynergyLink,
  trimSegment,
} from "../src/features/status/pentagonUtils";

describe("5-Stat Synergy Pentagon helpers", () => {
  it("computes 5 distinct pentagon vertex coordinates covering every StatKey", () => {
    const nodes = getPentagonNodes();
    expect(nodes).toHaveLength(5);
    expect(new Set(nodes.map((n) => n.key))).toEqual(new Set(StatKeySchema.options));
    expect(nodes[0]?.key).toBe("strength");
  });

  it("trims arrow segments cleanly without collapsing endpoints", () => {
    const { from, to } = trimSegment({ x: 0, y: 0 }, { x: 100, y: 0 }, 20);
    expect(from).toEqual({ x: 20, y: 0 });
    expect(to).toEqual({ x: 80, y: 0 });
  });

  it("resolves direct synergy partners and identifies blocked Agility <-> Intelligence link", () => {
    expect(getLinkedStats("strength").sort()).toEqual(["agility", "vitality"]);
    expect(getLinkedStats("agility").sort()).toEqual(["strength", "vitality"]);
    expect(isBlockedSynergyLink("agility", "intelligence")).toBe(true);
    expect(isBlockedSynergyLink("strength", "vitality")).toBe(false);
  });
});
