import { describe, expect, it } from "vitest";
import {
  AWAKENING_STEPS,
  DAILY_UNREAD_MESSAGE_LINES,
  GROWTH_ALARM_LINES,
  WELCOME_ALARM_LINES,
  nextAwakeningStep,
  prevAwakeningStep,
  validateAuthForm,
} from "../src/features/onboarding/onboardingMachine";

describe("onboarding awakening flow", () => {
  it("transitions cleanly across the 4 awakening steps", () => {
    expect(AWAKENING_STEPS).toEqual([
      "ALARM_WELCOME",
      "ALARM_GROWTH",
      "AUTH_FORM",
      "MESSAGE_DAILY_UNREAD",
    ]);

    expect(nextAwakeningStep("ALARM_WELCOME")).toBe("ALARM_GROWTH");
    expect(nextAwakeningStep("ALARM_GROWTH")).toBe("AUTH_FORM");
    expect(nextAwakeningStep("AUTH_FORM")).toBe("MESSAGE_DAILY_UNREAD");
    expect(nextAwakeningStep("MESSAGE_DAILY_UNREAD")).toBe("MESSAGE_DAILY_UNREAD");
    expect(prevAwakeningStep("ALARM_GROWTH")).toBe("ALARM_WELCOME");
    expect(prevAwakeningStep("ALARM_WELCOME")).toBe("ALARM_WELCOME");
  });

  it("preserves exact reference copy with semantic highlight markers", () => {
    expect(WELCOME_ALARM_LINES[0]).toContain("[[green:PLAYER]]");
    expect(GROWTH_ALARM_LINES[0]).toContain("[[green:PLAYER]]");
    expect(DAILY_UNREAD_MESSAGE_LINES[1]).toContain("[[red:UNREAD]]");
  });

  it("validates register & login forms via shared Zod schemas", () => {
    const validReg = validateAuthForm("register", {
      email: "  hunter@example.com ",
      password: "StrongPassword123!",
      playerName: " JinWoo ",
    });
    expect(validReg.valid).toBe(true);
    if (validReg.valid && validReg.mode === "register") {
      expect(validReg.payload.email).toBe("hunter@example.com");
      expect(validReg.payload.playerName).toBe("JinWoo");
    }

    const badReg = validateAuthForm("register", {
      email: "bad-email",
      password: "123",
      playerName: "A",
    });
    expect(badReg.valid).toBe(false);

    const validLogin = validateAuthForm("login", {
      email: "hunter@example.com",
      password: "StrongPassword123!",
      playerName: "",
    });
    expect(validLogin.valid).toBe(true);
  });
});
