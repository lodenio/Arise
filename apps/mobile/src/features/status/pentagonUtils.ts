import { STAT_BLOCKED_LINKS, STAT_SYNERGY_LINKS, type StatKey } from "@arise/shared";

export interface Point2D {
  readonly x: number;
  readonly y: number;
}

export interface PentagonNodeSpec {
  readonly key: StatKey;
  readonly label: string;
  readonly hypertrophyRole: string;
  readonly center: Point2D;
}

export const PENTAGON_CANVAS_SIZE = 300;
const PENTAGON_CENTER = PENTAGON_CANVAS_SIZE / 2;
const PENTAGON_RADIUS = 102;

const ORDERED_NODES: ReadonlyArray<{
  key: StatKey;
  label: string;
  angleDeg: number;
  hypertrophyRole: string;
}> = [
  {
    key: "strength",
    label: "STRENGTH",
    angleDeg: -90,
    hypertrophyRole: "Drives progressive overload on push-ups, rows, and heavy compound lifts.",
  },
  {
    key: "agility",
    label: "AGILITY",
    angleDeg: -18,
    hypertrophyRole: "Improves core stability, tempo control, and conditioning between sets.",
  },
  {
    key: "intelligence",
    label: "INTELLIGENCE",
    angleDeg: 54,
    hypertrophyRole: "Governs form precision, training split planning, and recovery pacing.",
  },
  {
    key: "sense",
    label: "SENSE",
    angleDeg: 126,
    hypertrophyRole: "Tracks sleep quality, mind-muscle connection, and readiness awareness.",
  },
  {
    key: "vitality",
    label: "VITALITY",
    angleDeg: 198,
    hypertrophyRole: "Powers protein surplus absorption, muscle repair, and max HP resilience.",
  },
];

/** Computes exact 2D coordinates for all 5 stat vertices on the SVG canvas. */
export function getPentagonNodes(): ReadonlyArray<PentagonNodeSpec> {
  return ORDERED_NODES.map((node) => {
    const rad = (node.angleDeg * Math.PI) / 180;
    return {
      key: node.key,
      label: node.label,
      hypertrophyRole: node.hypertrophyRole,
      center: {
        x: Math.round((PENTAGON_CENTER + PENTAGON_RADIUS * Math.cos(rad)) * 10) / 10,
        y: Math.round((PENTAGON_CENTER + PENTAGON_RADIUS * Math.sin(rad)) * 10) / 10,
      },
    };
  });
}

/** Shortens a segment between two vertex centers so arrows sit cleanly outside icon boxes. */
export function trimSegment(
  a: Point2D,
  b: Point2D,
  inset: number = 30,
): { from: Point2D; to: Point2D } {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy);
  if (len <= inset * 2 || len === 0) {
    return { from: a, to: b };
  }
  const ux = dx / len;
  const uy = dy / len;
  return {
    from: { x: a.x + ux * inset, y: a.y + uy * inset },
    to: { x: b.x - ux * inset, y: b.y - uy * inset },
  };
}

/** Returns all directly linked synergy partners for a given StatKey. */
export function getLinkedStats(stat: StatKey): StatKey[] {
  const linked = new Set<StatKey>();
  for (const [a, b] of STAT_SYNERGY_LINKS) {
    if (a === stat) {
      linked.add(b);
    } else if (b === stat) {
      linked.add(a);
    }
  }
  return Array.from(linked);
}

/** Checks whether two stats have a blocked/non-direct link (`agility` <-> `intelligence`). */
export function isBlockedSynergyLink(a: StatKey, b: StatKey): boolean {
  return STAT_BLOCKED_LINKS.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}
