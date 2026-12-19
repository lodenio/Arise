import "./global.css";
import { SYSTEM_PANEL_THEMES, SYSTEM_SEMANTIC_COLORS, type PlayerProfile } from "@arise/shared";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { SystemText } from "@/components/system";
import { WelcomeAuthScreen } from "@/features/onboarding";
import { InventoryScreen } from "@/features/inventory";
import { QuestDirectionsScreen } from "@/features/quest";
import { SkillsScreen } from "@/features/skills";
import { StatusScreen } from "@/features/status";
import { ariseApi } from "@/services/api/client";
import { defaultTokenStore } from "@/services/api/tokenStore";
import { useSystemFonts } from "@/theme/fonts";

type ActiveTab = "QUEST" | "STATUS" | "SKILLS" | "INVENTORY";

function AuthenticatedShell({
  player,
  onPlayerUpdated,
  onLoggedOut,
}: {
  player: PlayerProfile;
  onPlayerUpdated: (player: PlayerProfile) => void;
  onLoggedOut: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<ActiveTab>("QUEST");

  return (
    <View
      className="flex-1"
      style={{
        backgroundColor: SYSTEM_PANEL_THEMES.BLUE.gradientColors[0],
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      {/* Compact System HUD top bar */}
      <View
        className="flex-row items-center justify-between px-4 py-2.5 border-b"
        style={{
          backgroundColor: SYSTEM_PANEL_THEMES.BLUE.insetSurface,
          borderBottomColor: SYSTEM_SEMANTIC_COLORS.iceCyan,
        }}
      >
        <View className="flex-row items-center gap-3">
          <SystemText text={`[[green:${player.name}]]`} preset="bodyDirective" />
          <SystemText text={`LV.${player.level}`} preset="statValue" />
          {player.remainingPoints > 0 && (
            <SystemText text={`[[cyan:+${player.remainingPoints} PTS]]`} preset="statBonus" />
          )}
        </View>
        <Pressable
          onPress={async () => {
            await ariseApi.logout();
            onLoggedOut();
          }}
          hitSlop={8}
        >
          <SystemText text="[[dim:LOGOUT]]" preset="statBonus" />
        </Pressable>
      </View>

      <View className="flex-1">
        {activeTab === "QUEST" && <QuestDirectionsScreen onPlayerUpdated={onPlayerUpdated} />}
        {activeTab === "STATUS" && (
          <StatusScreen player={player} onPlayerUpdated={onPlayerUpdated} />
        )}
        {activeTab === "SKILLS" && <SkillsScreen />}
        {activeTab === "INVENTORY" && <InventoryScreen />}
      </View>

      {/* Bottom System navigation bar */}
      <View
        className="flex-row border-t"
        style={{
          backgroundColor: SYSTEM_PANEL_THEMES.BLUE.insetSurface,
          borderTopColor: SYSTEM_SEMANTIC_COLORS.iceCyan,
        }}
      >
        {(["QUEST", "STATUS", "SKILLS", "INVENTORY"] as const).map((tab) => {
          const isActive = activeTab === tab;
          return (
            <Pressable
              key={tab}
              onPress={() => setActiveTab(tab)}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              className="flex-1 items-center py-3"
              style={{
                backgroundColor: isActive ? "rgba(14, 116, 144, 0.35)" : "transparent",
                borderTopWidth: isActive ? 2 : 0,
                borderTopColor: SYSTEM_SEMANTIC_COLORS.iceCyan,
              }}
            >
              <SystemText
                text={isActive ? `[[cyan:${tab}]]` : `[[dim:${tab}]]`}
                preset="buttonLabel"
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function App() {
  const [fontsLoaded] = useSystemFonts();
  const [checkingSession, setCheckingSession] = useState(true);
  const [player, setPlayer] = useState<PlayerProfile | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const tokens = await defaultTokenStore.getTokens();
        if (!tokens) {
          return;
        }
        const { player: currentPlayer } = await ariseApi.getMe();
        if (active) {
          setPlayer(currentPlayer);
        }
      } catch {
        // Invalid or expired session falls back to WelcomeAuthScreen
      } finally {
        if (active) {
          setCheckingSession(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  if (!fontsLoaded || checkingSession) {
    return (
      <SafeAreaProvider>
        <View
          className="flex-1 items-center justify-center px-6"
          style={{ backgroundColor: SYSTEM_PANEL_THEMES.BLUE.gradientColors[0] }}
        >
          <StatusBar style="light" />
          <SystemText text="[INITIALIZING SYSTEM...]" preset="sectionHeading" align="center" />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {!player ? (
        <WelcomeAuthScreen onAuthenticated={setPlayer} />
      ) : (
        <AuthenticatedShell
          player={player}
          onPlayerUpdated={setPlayer}
          onLoggedOut={() => setPlayer(null)}
        />
      )}
    </SafeAreaProvider>
  );
}
