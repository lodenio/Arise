import type { Skill } from "@arise/shared";

export interface GroupedSkills {
  passive: Skill[];
  active: Skill[];
}

/** Splits skills into `[PASSIVE]` and `[ACTIVE]` groups preserving order. */
export function groupSkillsByType(skills: ReadonlyArray<Skill>): GroupedSkills {
  const passive: Skill[] = [];
  const active: Skill[] = [];

  for (const skill of skills) {
    if (skill.type === "PASSIVE") {
      passive.push(skill);
    } else {
      active.push(skill);
    }
  }

  return { passive, active };
}

/** Formats skill rank indicator matching `MAX` or `Lv.1`. */
export function formatSkillLevel(skill: Pick<Skill, "level" | "isMaxLevel">): string {
  return skill.isMaxLevel ? "MAX" : `Lv.${skill.level}`;
}

/** Formats skill mana cost label for the detail drawer. */
export function formatManaCost(manaCost: number): string {
  return manaCost <= 0 ? "PASSIVE (0 MANA)" : `${manaCost} MANA`;
}
