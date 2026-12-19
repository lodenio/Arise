import { SYSTEM_LAYOUT, type PanelVariant } from "@arise/shared";
import Svg, { G, Path } from "react-native-svg";
import { getOrnamentPalette, type TopCrestVariant } from "./ornamentUtils";

export interface TopCrestProps {
  variant?: PanelVariant;
  crestStyle?: TopCrestVariant;
  width?: number;
  height?: number;
}

/**
 * Top-center ornamental filigree crest sitting above System header bands.
 * Supports `standard` (crown curl) and `winged` (Job Change / Monarch banner).
 */
export function TopCrest({
  variant = "BLUE",
  crestStyle = "standard",
  width = crestStyle === "winged" ? 210 : SYSTEM_LAYOUT.topCrestWidth,
  height = crestStyle === "winged" ? 42 : SYSTEM_LAYOUT.topCrestHeight,
}: TopCrestProps) {
  const { stroke, highlight } = getOrnamentPalette(variant);

  if (crestStyle === "winged") {
    return (
      <Svg width={width} height={height} viewBox="0 0 240 48" fill="none" pointerEvents="none">
        <G opacity={0.35} stroke={highlight} strokeWidth={3} strokeLinecap="round">
          <Path d="M120 6 C112 18, 86 24, 24 22" />
          <Path d="M120 6 C128 18, 154 24, 216 22" />
        </G>
        <G stroke={stroke} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
          {/* Central fleur-de-lis spire */}
          <Path d="M120 4 C114 14, 114 24, 120 34 C126 24, 126 14, 120 4 Z" />
          {/* Left wing sweeps */}
          <Path d="M116 22 C98 10, 62 12, 16 20 C42 26, 78 28, 112 34" />
          <Path d="M114 28 C94 22, 64 30, 34 38 C64 40, 92 38, 116 36" />
          <Path d="M104 18 C92 14, 82 18, 86 24 C90 28, 98 24, 96 20" />
          {/* Right wing sweeps */}
          <Path d="M124 22 C142 10, 178 12, 224 20 C198 26, 162 28, 128 34" />
          <Path d="M126 28 C146 22, 176 30, 206 38 C176 40, 148 38, 124 36" />
          <Path d="M136 18 C148 14, 158 18, 154 24 C150 28, 142 24, 144 20" />
        </G>
      </Svg>
    );
  }

  return (
    <Svg width={width} height={height} viewBox="0 0 140 40" fill="none" pointerEvents="none">
      <G opacity={0.35} stroke={highlight} strokeWidth={2.8} strokeLinecap="round">
        <Path d="M70 4 C60 12, 48 26, 18 34" />
        <Path d="M70 4 C80 12, 92 26, 122 34" />
      </G>
      <G stroke={stroke} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
        {/* Central crest peak */}
        <Path d="M70 4 C63 12, 63 22, 70 30 C77 22, 77 12, 70 4 Z" />
        <Path d="M70 30 C64 34, 54 34, 48 28 C52 20, 62 20, 66 26" />
        <Path d="M70 30 C76 34, 86 34, 92 28 C88 20, 78 20, 74 26" />
        {/* Symmetric side filigree curls */}
        <Path d="M62 18 C48 8, 34 16, 40 28 C44 35, 22 38, 12 34" />
        <Path d="M78 18 C92 8, 106 16, 100 28 C96 35, 118 38, 128 34" />
        <Path d="M36 24 C28 18, 20 22, 24 28 C27 32, 33 30, 32 26" />
        <Path d="M104 24 C112 18, 120 22, 116 28 C113 32, 107 30, 108 26" />
      </G>
    </Svg>
  );
}
