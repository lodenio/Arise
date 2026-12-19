# Contributing to Arise

Thank you for contributing to **Arise**! This codebase prioritizes clarity, security, and small, well-tested changes.

## Prerequisites

- **Node.js** `>= 22`
- **pnpm** `12.30.1`
- **Docker Desktop** (for local MongoDB)

## Local Setup

1. Install workspace dependencies:
   ```bash
   pnpm install
   ```
2. Create local environment files from the templates (never commit `.env` or `.env.local`):
   - Copy `.env.example` → `.env`
   - Copy `apps/api/.env.example` → `apps/api/.env.local`
   - Generate strong random JWT secrets:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
3. Start MongoDB locally:
   ```bash
   docker compose up -d
   ```
4. Verify API health:
   ```bash
   pnpm dev:api
   # Visit http://localhost:3001/api/health
   ```

## Engineering Standards

- **Small, Focused Commits**: Break UI pages and API features into single-concern commits (e.g., a reusable primitive, a single route, or a single screen section) using Conventional Commits (`feat(api): ...`, `fix(mobile): ...`, `chore(repo): ...`).
- **Reuse First**: Put shared types, Zod schemas, math, and design tokens in `packages/shared` (`@arise/shared`). Never duplicate validation or progression formulas across `apps/api` and `apps/mobile`.
- **No Unnecessary Complexity**: Keep functions short, typed (`no any`), and covered by unit tests.
- **Documentation**: Significant architectural changes require an ADR in `docs/adr/`.

## Required Verification Before Committing

```bash
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```
