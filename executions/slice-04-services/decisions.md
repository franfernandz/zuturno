# Slice 04 — Services Engine · Decisions

---

### D1. Unified `saveService` action for create/update

- **Context**: Both create and update share the same form fields (name, description, duration, buffers, price).
- **Rationale**: A single server action avoids duplicating validation and parsing logic. The action checks for `service_id` in form data to determine insert vs. update. Simplifies the `ServiceForm` component (no conditional `useActionState`).
- **Impact**: One action to maintain instead of two. The standalone `createService` and `updateService` are kept for API completeness but unused.

### D2. Service form on the same page as listing

- **Context**: The services page at `/dashboard/commerce/[slug]/services` shows both the service list and the "Add service" form in a single layout, separated by a divider.
- **Rationale**: Follows the same pattern as the commerce settings page (sections stacked vertically). Keeps navigation minimal — one page to manage all services.
- **Impact**: Edit mode is not yet implemented (form creates new services only). The form component accepts an optional `service` prop ready for edit mode in a future enhancement.

### D3. Toggle as a server action with `useActionState`

- **Context**: The `ServiceCard` uses `useActionState` to wrap the `toggleService` action for the activate/deactivate button.
- **Rationale**: `useActionState` is the idiomatic pattern for form mutations in this project (see slice-02 D2). Wrapping the toggle in a form with hidden inputs keeps it accessible (works without JS) and consistent with the rest of the codebase.
- **Impact**: Each service card creates its own `useActionState` instance. Minimal overhead since service count per commerce is typically < 20.

### D4. Services linked from sidebar

- **Context**: Added "Services" to the dashboard sidebar navigation, between Dashboard and Settings.
- **Rationale**: Services are a primary feature — they need prominent, always-accessible navigation. Grouping them with settings makes sense since both are commerce configuration.
- **Impact**: Sidebar now has 3 links when commerce exists: Dashboard, Services, Settings.

### D5. No edit/delete UI in this iteration

- **Context**: The card displays service info and a toggle button, but no edit or delete controls.
- **Rationale**: Toggle (activation) is the most critical action for MVP — it controls whether a service is bookable. Edit and delete are secondary and can be added in a follow-up without breaking changes.
- **Impact**: Users must delete via Supabase dashboard for now. The server action `deleteService` exists and can be wired to a button when needed.
