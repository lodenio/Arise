# ADR 0001: pnpm Monorepo, Next.js API, MongoDB, and Expo Mobile

- **Status**: Accepted
- **Date**: 2026-12-19

## Context

Arise requires a backend API with persistent user progression data, a cross-platform mobile UI faithful to the Solo Leveling System panels, and shared validation/formulas so rules never drift between client and server.

## Decision

1. **Package Manager & Workspaces**: Use **pnpm workspaces** (`apps/*`, `packages/*`) with committed `pnpm-lock.yaml` and strict build-script allowlisting (`allowBuilds`).
2. **Shared Package (`packages/shared`)**: Centralize Zod schemas, progression formulas, and System UI design tokens.
3. **Backend (`apps/api`)**: Use **Next.js (App Router Route Handlers) + TypeScript + Mongoose (MongoDB)**, containerized locally via Docker (`mongo:8.0`) bound to `127.0.0.1`.
4. **Frontend (`apps/mobile`)**: Use **React Native (Expo) + TypeScript + NativeWind (Tailwind CSS)** with `react-native-svg` and `expo-linear-gradient` for crisp System ornaments and holographic frames.

## Consequences

- Shared Zod contracts guarantee identical validation on mobile forms and API endpoints.
- Local MongoDB runs cleanly via Docker without requiring system-wide `mongod` installation.
- Expo and Next.js both transpile `@arise/shared` directly from TypeScript source in development.
