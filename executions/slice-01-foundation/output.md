# Slice 01 — Foundation · Output

> Completed: 2026-07-02
> Status: ✅ Ready for QA

---

## Deliverables

### 1. Next.js App Router Project

- **Framework**: Next.js 16.2.10 (Turbopack)
- **React**: 19.2.4
- **TypeScript**: 5.x (strict mode enabled)
- **TailwindCSS**: v4 with `@tailwindcss/postcss`
- **Linting**: ESLint 9 with `eslint-config-next`
- **Package manager**: npm

### 2. Project Structure

```
src/
├── app/
│   ├── globals.css              # Design tokens & Tailwind imports
│   ├── layout.tsx               # Root layout (fonts, ToastProvider)
│   ├── page.tsx                 # Landing placeholder
│   ├── error.tsx                # Global error boundary
│   ├── loading.tsx              # Global loading UI
│   ├── not-found.tsx            # 404 page
│   ├── proxy.ts                 # Request proxy (formerly middleware)
│   ├── (public)/
│   │   └── layout.tsx           # Public route group layout
│   ├── (auth)/
│   │   └── layout.tsx           # Auth route group layout
│   └── (dashboard)/
│       └── layout.tsx           # Dashboard route group layout
├── domains/
│   ├── auth/                    # Auth domain stub
│   ├── commerce/                # Commerce domain stub
│   ├── services/                # Services domain stub
│   ├── professionals/           # Professionals domain stub
│   ├── availability/            # Availability domain stub
│   ├── booking/                 # Booking domain stub
│   └── notifications/           # Notifications domain stub
├── shared/
│   ├── components/
│   │   ├── Button.tsx           # Button primitive (4 variants, 3 sizes, loading)
│   │   ├── Input.tsx            # Input primitive (label, error, a11y)
│   │   ├── Loading.tsx          # Loading spinner & PageLoading
│   │   ├── ErrorBoundary.tsx    # Error UI with reset & error ID
│   │   ├── ToastProvider.tsx    # Toast context + provider + renderer
│   │   └── index.ts             # Barrel exports
│   ├── hooks/                   # Shared hooks (ready for future use)
│   ├── lib/
│   │   └── safe-action.ts       # Server action error wrapper
│   ├── types/
│   │   └── index.ts             # Shared type definitions
│   └── utils/
│       └── cn.ts                # Classname utility
└── infra/
    ├── config/
    │   └── env.ts               # Env variable accessor + assertEnv()
    ├── logging/
    │   └── logger.ts            # Structured logger (debug/info/warn/error)
    └── supabase/
        ├── client.ts            # Browser Supabase client
        ├── server.ts            # Server Supabase client + service client
        ├── middleware.ts        # Supabase session refresh for proxy
        └── index.ts             # Barrel exports
```

### 3. Environment Variables

| Variable | Required | Runtime |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | client/server |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | client/server |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | server only |
| `NEXT_PUBLIC_APP_URL` | No | client/server |
| `LOG_LEVEL` | No | server only |

Files: `.env.example`, `.env.local.example`

### 4. Design System Primitives

| Component | Props | Features |
|---|---|---|
| `Button` | variant, size, loading, disabled | 4 variants (primary/secondary/ghost/danger), 3 sizes, loading spinner |
| `Input` | label, error, ref forwarding | a11y labels, aria-invalid, error message |
| `Loading` | size | Spinner animation, SR-only label |
| `PageLoading` | — | Full-page centered loading state |

### 5. Toast System

- **Provider**: `ToastProvider` wraps root layout
- **Hook**: `useToast()` returns `{ toast }` function
- **Variants**: success, error, info, warning
- **Auto-dismiss**: 4 seconds
- **Accessibility**: `aria-live="polite"`, `role="alert"`

### 6. Error & Loading Boundaries

- `src/app/error.tsx` — Client error boundary with "Try again" reset
- `src/app/loading.tsx` — Suspense loading fallback
- `src/app/not-found.tsx` — 404 page with "Go home" link

### 7. Proxy (Middleware)

- Convention: `proxy.ts` (Next.js 16+, replaces `middleware.ts`)
- Matcher: Excludes static files, runs on all other routes
- Function: `updateSession()` — Supabase cookie refresh

### 8. Logging Layer

- Levels: debug, info, warn, error
- Format: `[timestamp] [LEVEL] message {meta}`
- Configurable via `LOG_LEVEL` env var
- No external dependencies

---

## Verification

- `npm run build` — ✅ Compiles & typechecks
- `npm run lint` — ✅ No errors
