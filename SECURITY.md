# Security Policy

## Core Security Guarantees

1. **Zero Secrets in Git**: `.env`, `.env.*` (except `.env.example`), private keys, and local reference/planning folders (`My_Suggestion/`, `Plan/`) are strictly excluded via `.gitignore`.
2. **No Personal User Data in Source Code**: All profile stats, body metrics, workout logs, and credentials live exclusively in MongoDB at runtime.
3. **Database Network Isolation**: Local Docker MongoDB binds only to `127.0.0.1` (`localhost`) and requires authentication.
4. **Server-Side Validation**: Every API route validates payloads with Zod schemas from `@arise/shared` and enforces authentication and authorization server-side.
5. **Safe Error Handling**: API responses return structured error codes without exposing stack traces, database URIs, or internal error messages.

## Reporting a Vulnerability

If you discover a security issue in Arise:

- **Do not** open a public GitHub issue containing exploit details or credentials.
- Contact the repository maintainer privately via GitHub security advisories or private message with reproduction steps and impact details.
