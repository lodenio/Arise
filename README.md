# Arise

A Solo Leveling inspired personal growth and hypertrophy workout system built as a modular TypeScript monorepo.

## Architecture

```text
Arise/
├── apps/
│   ├── api/         # Next.js + TypeScript + MongoDB (Docker) backend API
│   └── mobile/      # React Native (Expo) + NativeWind (Tailwind CSS) client
├── packages/
│   └── shared/      # Shared TypeScript types, Zod schemas, design tokens & formulas
├── pnpm-workspace.yaml
└── tsconfig.base.json
```

## Security & Privacy Rules

- **Never commit `.env` or secret files.** Only `.env.example` templates with placeholder values belong in Git.
- **No personal user data in source code.** All profile metrics, workout logs, and stats live strictly in MongoDB at runtime.
- **Server-authoritative progression.** XP, levels, stat points, quest completion, and rewards are computed and validated exclusively by `apps/api`.
- **Client token safety.** Mobile stores auth tokens in `expo-secure-store`, and only public URLs (`EXPO_PUBLIC_*`) are exposed to the mobile bundle.

## Development Workflow

We build incrementally in small, single-concern commits:

1. Plan the section/feature and validate the design against the System UI specification.
2. Implement with reusable primitives and shared contracts (`@arise/shared`).
3. Verify (`typecheck`, `lint`, `test`) before committing.

## Local Tooling

- **Node.js** `>= 22`
- **pnpm** `12.30.1`
- **Docker Desktop** (for local MongoDB)
