import {
  LoginSchema,
  RegisterPlayerSchema,
  type LoginInput,
  type RegisterPlayerInput,
} from "@arise/shared";

export const AWAKENING_STEPS = [
  "ALARM_WELCOME",
  "ALARM_GROWTH",
  "AUTH_FORM",
  "MESSAGE_DAILY_UNREAD",
] as const;

export type AwakeningStep = (typeof AWAKENING_STEPS)[number];
export type AuthMode = "register" | "login";

export const WELCOME_ALARM_LINES = ["[WELCOME, [[green:PLAYER]].]"] as const;
export const GROWTH_ALARM_LINES = [
  "[THE SYSTEM WILL HELP THE '[[green:PLAYER]]'S GROWTH.]",
] as const;
export const DAILY_UNREAD_MESSAGE_LINES = [
  "[DAILY QUEST: PREPARING TO BECOME STRONG]",
  "HAS ARRIVED ([[red:UNREAD]])",
] as const;

export function nextAwakeningStep(current: AwakeningStep): AwakeningStep {
  const index = AWAKENING_STEPS.indexOf(current);
  if (index === -1 || index >= AWAKENING_STEPS.length - 1) {
    return AWAKENING_STEPS[AWAKENING_STEPS.length - 1] ?? current;
  }
  return AWAKENING_STEPS[index + 1] ?? current;
}

export function prevAwakeningStep(current: AwakeningStep): AwakeningStep {
  const index = AWAKENING_STEPS.indexOf(current);
  if (index <= 0) {
    return AWAKENING_STEPS[0];
  }
  return AWAKENING_STEPS[index - 1] ?? current;
}

export type AuthValidationResult =
  | { valid: true; mode: "register"; payload: RegisterPlayerInput }
  | { valid: true; mode: "login"; payload: LoginInput }
  | { valid: false; error: string };

/**
 * Validates registration or login inputs using @arise/shared Zod schemas
 * before sending a network request.
 */
export function validateAuthForm(
  mode: AuthMode,
  fields: { email: string; password: string; playerName: string },
): AuthValidationResult {
  if (mode === "register") {
    const parsed = RegisterPlayerSchema.safeParse({
      email: fields.email.trim(),
      password: fields.password,
      playerName: fields.playerName.trim(),
    });
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0]?.message ?? "Invalid registration details.";
      return { valid: false, error: firstIssue };
    }
    return { valid: true, mode: "register", payload: parsed.data };
  }

  const parsed = LoginSchema.safeParse({
    email: fields.email.trim(),
    password: fields.password,
  });
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid login credentials.";
    return { valid: false, error: firstIssue };
  }
  return { valid: true, mode: "login", payload: parsed.data };
}
