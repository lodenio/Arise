import {
  STAT_BLOCKED_LINKS,
  STAT_SYNERGY_LINKS,
  SYSTEM_FONTS,
  SYSTEM_PANEL_THEMES,
  SYSTEM_SEMANTIC_COLORS,
  type PanelVariant,
  type StatKey,
} from "@arise/shared";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop } from "react-native-svg";
import { SystemText } from "@/components/system";
import {
  PENTAGON_CANVAS_SIZE,
  getLinkedStats,
  getPentagonNodes,
  trimSegment,
  type Point2D,
} from "./pentagonUtils";

export interface StatSynergyPentagonProps {
  variant?: PanelVariant;
}

function StatIconGlyph({ stat, x, y }: { stat: StatKey; x: number; y: number }) {
  return (
    <G transform={`translate(${x - 14}, ${y - 14})`} stroke="#FFFFFF" fill="#FFFFFF">
      {stat === "strength" && (
        <Path
          d="M5 20 C6 13, 12 12, 16 14 L18 9 C17 6, 20 5, 22 7 C24 9, 23 13, 21 15 L22 20 C17 22, 10 22, 5 20 Z"
          strokeWidth={1}
        />
      )}
      {stat === "vitality" && (
        <G>
          <Path
            d="M14 23 C8 19, 4 14, 4 9.5 C4 6.5, 6.5 4.5, 9.2 4.5 C11.4 4.5, 13.1 5.7, 14 7.3 C14.9 5.7, 16.6 4.5, 18.8 4.5 C21.5 4.5, 24 6.5, 24 9.5 C24 14, 20 19, 14 23 Z"
            fill="none"
            strokeWidth={2}
          />
          <Path
            d="M6.5 13 L10 13 L12 9.5 L15 16.5 L17 13 L21.5 13"
            fill="none"
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </G>
      )}
      {stat === "agility" && (
        <Path
          d="M12 4 L17 4 L18 14 C19.5 16.5, 22.5 18, 24 19.5 C24 22, 20 23, 14 22.5 C11 22, 10 19.5, 11.5 16.5 L12 4 Z"
          strokeWidth={1}
        />
      )}
      {stat === "sense" && (
        <G fill="none" strokeWidth={1.9} strokeLinecap="round">
          <Path d="M4 14 C8 8.5, 20 8.5, 24 14 C20 19.5, 8 19.5, 4 14 Z" />
          <Circle cx={14} cy={14} r={3.4} fill="#FFFFFF" stroke="none" />
          <Line x1={14} y1={5} x2={14} y2={7.5} />
          <Line x1={8.5} y1={6.5} x2={10} y2={8.5} />
          <Line x1={19.5} y1={6.5} x2={18} y2={8.5} />
        </G>
      )}
      {stat === "intelligence" && (
        <G fill="none" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          <Path d="M10 23 L10 19 C7.5 17.5, 7 14, 7.5 11 C8 7, 11.5 5, 15.5 5 C19 5, 21.5 7.5, 21.5 11 C21.5 13, 22.8 14.5, 22.5 15.8 L21 16.5 L21 19.5 C21 21.5, 18.5 23, 15 23 Z" />
          <Path d="M11.5 11 C12.5 9, 17 9, 18 11.5 C18.5 13.5, 16.5 15, 14 15 C12 15, 11 13, 11.5 11 Z" />
        </G>
      )}
    </G>
  );
}

function BidirectionalArrow({
  from,
  to,
  color,
  highlighted,
  blocked = false,
}: {
  from: Point2D;
  to: Point2D;
  color: string;
  highlighted: boolean;
  blocked?: boolean;
}) {
  const opacity = highlighted ? 1 : 0.45;
  const strokeWidth = highlighted ? 2.4 : 1.7;
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2;

  return (
    <G opacity={opacity}>
      <Line
        x1={from.x}
        y1={from.y}
        x2={to.x}
        y2={to.y}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeDasharray={blocked ? "4 3" : undefined}
        strokeLinecap="round"
      />
      <Circle cx={from.x} cy={from.y} r={2.4} fill={color} />
      <Circle cx={to.x} cy={to.y} r={2.4} fill={color} />
      {blocked && (
        <G stroke={SYSTEM_SEMANTIC_COLORS.crimsonRed} strokeWidth={2.4} strokeLinecap="round">
          <Line x1={midX - 6} y1={midY - 6} x2={midX + 6} y2={midY + 6} />
          <Line x1={midX + 6} y1={midY - 6} x2={midX - 6} y2={midY + 6} />
        </G>
      )}
    </G>
  );
}

/**
 * Interactive 5-Stat Synergy Pentagon (`202527.png`) showing how attributes link
 * and mapping each stat to muscle hypertrophy & recovery.
 */
export function StatSynergyPentagon({ variant = "BLUE" }: StatSynergyPentagonProps) {
  const [selectedStat, setSelectedStat] = useState<StatKey>("strength");
  const theme = SYSTEM_PANEL_THEMES[variant];
  const nodes = getPentagonNodes();
  const nodeByKey = new Map(nodes.map((n) => [n.key, n]));
  const linked = new Set(getLinkedStats(selectedStat));
  const selectedNode = nodeByKey.get(selectedStat);

  return (
    <View
      className="items-center p-3"
      style={{
        backgroundColor: theme.insetSurface,
        borderWidth: 1,
        borderColor: theme.headerHairlineColor,
        borderRadius: 2,
      }}
    >
      <SystemText text="5-STAT SYNERGY MATRIX" preset="sectionHeading" align="center" />

      <View className="mt-1">
        <Svg width={PENTAGON_CANVAS_SIZE} height={PENTAGON_CANVAS_SIZE} viewBox="0 0 300 300">
          <Defs>
            <LinearGradient id="statBoxGrad" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0%" stopColor="#FB923C" />
              <Stop offset="100%" stopColor="#EF4444" />
            </LinearGradient>
          </Defs>

          {/* Direct bidirectional synergy edges */}
          {STAT_SYNERGY_LINKS.map(([a, b]) => {
            const nodeA = nodeByKey.get(a);
            const nodeB = nodeByKey.get(b);
            if (!nodeA || !nodeB) {
              return null;
            }
            const seg = trimSegment(nodeA.center, nodeB.center, 31);
            const isHighlighted = a === selectedStat || b === selectedStat;
            return (
              <BidirectionalArrow
                key={`${a}-${b}`}
                from={seg.from}
                to={seg.to}
                color={isHighlighted ? SYSTEM_SEMANTIC_COLORS.iceCyan : "#FB7185"}
                highlighted={isHighlighted}
              />
            );
          })}

          {/* Blocked link (Agility <-x-> Intelligence) */}
          {STAT_BLOCKED_LINKS.map(([a, b]) => {
            const nodeA = nodeByKey.get(a);
            const nodeB = nodeByKey.get(b);
            if (!nodeA || !nodeB) {
              return null;
            }
            const seg = trimSegment(nodeA.center, nodeB.center, 31);
            return (
              <BidirectionalArrow
                key={`blocked-${a}-${b}`}
                from={seg.from}
                to={seg.to}
                color={SYSTEM_SEMANTIC_COLORS.crimsonRed}
                highlighted={a === selectedStat || b === selectedStat}
                blocked
              />
            );
          })}

          {/* 5 clickable stat badges */}
          {nodes.map((node) => {
            const isSelected = node.key === selectedStat;
            const isPartner = linked.has(node.key);
            const boxSize = 42;
            const half = boxSize / 2;

            return (
              <G key={node.key} onPress={() => setSelectedStat(node.key)}>
                <Rect
                  x={node.center.x - half}
                  y={node.center.y - half}
                  width={boxSize}
                  height={boxSize}
                  rx={4}
                  fill="url(#statBoxGrad)"
                  stroke={
                    isSelected
                      ? "#FFFFFF"
                      : isPartner
                        ? SYSTEM_SEMANTIC_COLORS.iceCyan
                        : "rgba(255,255,255,0.35)"
                  }
                  strokeWidth={isSelected ? 2.5 : isPartner ? 1.8 : 1}
                />
                <StatIconGlyph stat={node.key} x={node.center.x} y={node.center.y} />
              </G>
            );
          })}
        </Svg>
      </View>

      {/* Accessible quick-select pills matching the 5 vertices */}
      <View className="flex-row flex-wrap items-center justify-center gap-1.5 mt-1">
        {nodes.map((node) => {
          const isSelected = node.key === selectedStat;
          return (
            <Pressable
              key={node.key}
              onPress={() => setSelectedStat(node.key)}
              className="px-2.5 py-1"
              style={{
                borderWidth: 1,
                borderColor: isSelected
                  ? SYSTEM_SEMANTIC_COLORS.iceCyan
                  : "rgba(148, 163, 184, 0.35)",
                backgroundColor: isSelected ? "rgba(14, 116, 144, 0.45)" : "transparent",
                borderRadius: 2,
              }}
            >
              <Text
                style={{
                  color: isSelected ? "#FFFFFF" : "#94A3B8",
                  fontFamily: SYSTEM_FONTS.techBold,
                  fontSize: 11,
                }}
              >
                {node.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {selectedNode && (
        <View className="mt-3 w-full gap-1">
          <SystemText
            text={`[[gold:${selectedNode.label}]] · SYNERGIZES WITH: [[cyan:${Array.from(linked)
              .map((s) => s.toUpperCase())
              .join(", ")}]]`}
            preset="statBonus"
            align="center"
          />
          <SystemText
            text={selectedNode.hypertrophyRole}
            preset="statBonus"
            align="center"
            uppercase={false}
          />
        </View>
      )}
    </View>
  );
}
