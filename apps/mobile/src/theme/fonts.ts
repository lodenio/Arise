import {
  BarlowCondensed_500Medium,
  BarlowCondensed_600SemiBold,
  BarlowCondensed_700Bold,
} from "@expo-google-fonts/barlow-condensed";
import {
  Rajdhani_500Medium,
  Rajdhani_600SemiBold,
  Rajdhani_700Bold,
} from "@expo-google-fonts/rajdhani";
import { ShareTechMono_400Regular } from "@expo-google-fonts/share-tech-mono";
import { SYSTEM_FONTS } from "@arise/shared";
import { useFonts } from "expo-font";

export const SYSTEM_FONT_ASSETS = {
  [SYSTEM_FONTS.displayMedium]: BarlowCondensed_500Medium,
  [SYSTEM_FONTS.displaySemiBold]: BarlowCondensed_600SemiBold,
  [SYSTEM_FONTS.displayBold]: BarlowCondensed_700Bold,
  [SYSTEM_FONTS.techRegular]: Rajdhani_500Medium,
  [SYSTEM_FONTS.techSemiBold]: Rajdhani_600SemiBold,
  [SYSTEM_FONTS.techBold]: Rajdhani_700Bold,
  [SYSTEM_FONTS.mono]: ShareTechMono_400Regular,
} as const;

/** Loads all weight-explicit System fonts for Android, iOS, and Web. */
export function useSystemFonts(): readonly [boolean, Error | null] {
  return useFonts(SYSTEM_FONT_ASSETS);
}
