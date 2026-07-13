# Slice 01 — Foundation · Decisions

---

### D1. Next.js 16 with Turbopack
- **Context**: Next.js 16.2.10 was scaffolded by `create-next-app`.
- **Rationale**: Latest stable App Router with Turbopack. Using the framework's default build pipeline.
- **Impact**: `proxy.ts` replaces `middleware.ts`. No Pages Router mixed in.

### D2. TypeScript strict mode
- **Context**: `tsconfig.json` has `"strict": true` enabled by default.
- **Rationale**: Catch null/undefined errors at compile time. Required for production safety.
- **Impact**: All code must handle nullable types explicitly.

### D3. TailwindCSS v4 with `@theme` directives
- **Context**: TailwindCSS v4 uses `@theme inline` for design tokens in CSS.
- **Rationale**: Framework default. No external config file needed. Tokens live in `globals.css`.
- **Impact**: Custom `tailwind.config.ts` is unnecessary; all customization is CSS-driven.

### D4. Domain-first module architecture
- **Context**: 7 domain modules under `src/domains/`: auth, commerce, services, professionals, availability, booking, notifications.
- **Rationale**: Aligns with ROADMAP.md slice breakdown. Each slice maps to a domain. Prevents coupling.
- **Impact**: Feature code stays within domain boundaries. Cross-domain communication goes through shared/infra layers.

### D5. Route groups segmented by access level
- **Context**: `(public)`, `(auth)`, `(dashboard)` route groups.
- **Rationale**: Each group gets its own layout. Auth-guarding will apply at the group level in Slice 02.
- **Impact**: Clean URL structure (no prefixes). Layouts are isolated per group.

### D6. Lightweight custom toast system
- **Context**: Chose React Context over a library (e.g., `sonner`, `react-hot-toast`).
- **Rationale**: Minimal dependency footprint for Slice 01. The implementation is ~60 lines and covers all needed variants.
- **Impact**: Easy to replace with a library later if more features needed (stacking, swipe-dismiss).

### D7. Supabase SSR with cookie-based auth
- **Context**: Using `@supabase/ssr` package for client/server/middleware patterns.
- **Rationale**: Official Supabase pattern for Next.js App Router. Handles session refresh via cookies automatically.
- **Impact**: Auth implementation in Slice 02 will use these clients directly.

### D8. Environment variables validated at runtime
- **Context**: `assertEnv()` function checks required vars at startup.
- **Rationale**: Fail fast if misconfigured. Prevents silent failures in production.
- **Impact**: App will throw on boot if Supabase credentials are missing.

### D9. Proxy (middleware) uses Supabase session refresh
- **Context**: `proxy.ts` calls `updateSession()` which refreshes the Supabase auth cookie.
- **Rationale**: Keeps session alive across requests. Foundation for route protection in Slice 02.
- **Impact**: Every request runs through Supabase cookie refresh — negligible overhead.

### D10. No external component library
- **Context**: Button, Input, Loading are hand-built.
- **Rationale**: Full control over styling. No dependency on `shadcn/ui` or similar until needed.
- **Impact**: More manual work for complex components in later slices.
