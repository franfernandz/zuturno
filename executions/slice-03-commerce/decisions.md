# Slice 03 — Commerce Core · Decisions

---

### D1. `dashboard/` folder instead of `(dashboard)` route group
- **Context**: Slice 01 created `(dashboard)` as a route group, which omits the group name from the URL path.
- **Rationale**: Routes need to be under `/dashboard/` prefix for the proxy to protect them. Route groups omit the prefix, so `/dashboard/commerce/new` would be at `/commerce/new`. Changed to a real `dashboard/` folder.
- **Impact**: Breaks from the initial Slice 01 convention. All dashboard routes now correctly use `/dashboard/` prefix.

### D2. Commerce ownership by single user
- **Context**: `commerces.owner_id` references `auth.users.id`. `getCommerceByOwner()` fetches by authenticated user.
- **Rationale**: MVP assumption — one commerce per user. Simplifies data access and authorization. Multi-commerce support can be added later.
- **Impact**: `requireCommerceByOwner()` is the single source of truth. All settings pages verify ownership via slug match.

### D3. Slug generated server-side with collision handling
- **Context**: `generateSlug()` slugifies the name, checks DB, appends random suffix on conflict.
- **Rationale**: Slugs must be unique for public commerce pages. Client-side generation is unreliable (race conditions). Server-side with DB check is atomic.
- **Impact**: Slug is never user-editable directly — derived from name. Avoids slug squatting and empty slug edge cases.

### D4. Individual server actions per settings section
- **Context**: Six separate server actions (profile, contact, location, branding, notifications) instead of one monolithic update.
- **Rationale**: Each section is semantically independent. Keeps actions small, focused, and easy to audit. Prevents accidental overwrites across sections.
- **Impact**: More files, but each action is ~20 lines. Changes are isolated.

### D5. Forms pre-filled from server component
- **Context**: Settings page is an async server component that fetches commerce data, passes it as prop to client form components.
- **Rationale**: Initial values come from the server, no client-side loading state needed. Prevents layout shift.
- **Impact**: More server component boilerplate but better UX and zero flash of empty form.

### D6. Supabase table name `commerces`
- **Context**: Table is named `commerces` (plural) following Supabase convention.
- **Rationale**: Consistent with Supabase's auto-generated REST API and RLS policies. Plural table names are idiomatic in Supabase.
- **Impact**: Domain code references `supabase.from("commerces")`. Must match the actual table name in the database.

### D7. No file upload for logo
- **Context**: `logo_url` is a text field expecting a URL, not a file upload.
- **Rationale**: File upload requires Supabase Storage configuration, which is out of scope for this slice. Accepting a URL allows users to link an existing logo.
- **Impact**: Logo upload will need a future slice. The data model supports it via `logo_url` already.
