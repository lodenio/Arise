# Arise Architecture

Arise is a full-stack personal growth and hypertrophy tracking system modeled after the Solo Leveling System UI. It is structured as a strict TypeScript monorepo so domain validation, progression math, and visual design tokens have a single source of truth.

## Monorepo Dependency Graph

```text
packages/shared  <────  apps/api (Next.js App Router + MongoDB)
                 <────  apps/mobile (Expo React Native + NativeWind)
```

- `packages/shared` has **zero** framework dependencies (only `zod`), so both server and mobile import it directly.
- `apps/api` and `apps/mobile` never import from each other directly—they communicate strictly via typed HTTP JSON contracts validated by `@arise/shared`.

## Backend Layering (`apps/api/src/`)

Every backend feature follows four unidirectional layers:

```text
HTTP Request
   │
   ▼
app/api/** (Route Handlers)   ── Parse & validate input (Zod), enforce auth/rate limits
   │
   ▼
services/**                   ── Pure business orchestration & progression rules
   │
   ▼
repositories/**               ── Mongoose queries & atomic DB updates
   │
   ▼
models/**                     ── MongoDB schemas, field constraints, & indexes
```

### Why This Layering Matters

1. **Route handlers stay thin** (<50 lines) and never talk to Mongoose directly.
2. **Services are framework-agnostic** and can be unit-tested cleanly without HTTP mocking.
3. **Repositories isolate database quirks** so queries, projections, and indexes stay consistent.

## Security & Privacy Boundaries

- **Server-Authoritative Progression**: The mobile client only submits user actions (e.g., logging reps, allocating a point, claiming a reward). XP, level-ups, `maxHp`/`maxMp`, and reward eligibility are computed solely on the server.
- **Secret Isolation**: `MONGODB_URI`, `JWT_ACCESS_SECRET`, and `JWT_REFRESH_SECRET` exist only in `apps/api` server-only env vars (`src/lib/env.ts`).
- **Public Client Env**: Only `EXPO_PUBLIC_API_URL` is exposed to `apps/mobile`.
- **Token Storage**: Access and refresh tokens are stored in `expo-secure-store` on mobile, never plain `AsyncStorage`.
