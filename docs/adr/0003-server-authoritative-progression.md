# ADR 0003: Server-Authoritative Progression & Explicit Font Tokens

- **Status**: Accepted
- **Date**: 2026-12-19

## Context

1. Gamified fitness apps are vulnerable to client tampering if XP, level-ups, or stat allocations are calculated on the device.
2. React Native on Android falls back to the default system font (`Roboto`) if a custom `fontFamily` is paired with a CSS `fontWeight` instead of a weight-specific font file name.

## Decision

1. **Server-Authoritative State**: All XP grants, multi-level-ups, derived `HP`/`MP` updates, stat point allocations, and reward claims execute and persist on `apps/api` using pure functions from `@arise/shared`.
2. **Weight-Explicit Typography Tokens**: `SYSTEM_FONTS` in `@arise/shared` maps each weight (`BarlowCondensed_700Bold`, `BarlowCondensed_600SemiBold`, `Rajdhani_700Bold`, `ShareTechMono_400Regular`, etc.) to its exact PostScript/font asset key.
3. **Three Panel Themes**: Support `BLUE` (standard System), `EMERALD` (Titles / S-Rank / Rune Stones), and `MONARCH` (Shadow Monarch purple aura + ice-cyan inner frame).

## Consequences

- Progression integrity is preserved regardless of client modifications.
- Typography renders consistently across Android, iOS, and Web without weight fallback bugs.
