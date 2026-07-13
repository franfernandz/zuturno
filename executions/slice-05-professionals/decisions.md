# Slice 05 — Professionals Engine · Decisions

---

### D1. Unified `saveProfessional` action for create/update

- **Context**: Both create and update share the same form fields and service assignment logic.
- **Rationale**: Follows slice-04 D1 pattern. The action checks for `professional_id` in form data to determine insert vs. update, avoiding duplicated validation and parsing.
- **Impact**: One action to maintain instead of two. Service assignments are synced by deleting + re-inserting on update.

### D2. Service assignment via checkboxes in ProfessionalForm

- **Context**: Professionals can be assigned to multiple services. The form needs to show all services belonging to the commerce and allow multi-select.
- **Rationale**: Chakra UI Checkbox components are used in a list, with each checkbox having `name="service_ids"` so `formData.getAll("service_ids")` collects all checked values. No custom multi-select component needed for MVP.
- **Impact**: The form receives `services` as a prop (fetched server-side in the page). The `ProfessionalList` also needs services to render assigned service tags.

### D3. ProfessionalCard receives both services list and servicesMap

- **Context**: The card needs the full list of services (to pass to the inline edit form) and a lookup map (to render service tags by ID).
- **Rationale**: The services list is fetched once in `ProfessionalList` and passed down. The map is built in the async component to avoid repeated array lookups.
- **Impact**: Props are slightly bulkier but avoid duplicating data fetching.

### D4. Open category system (free text)

- **Context**: The `category` field stores a free-text string (e.g. "Barber", "Stylist", "Nail Technician").
- **Rationale**: No fixed enum — businesses have diverse role structures. Category mapping can be normalized in a future slice if needed.
- **Impact**: Simple text input. No category constraints at DB or app level.

### D5. Cascade delete for professional_services

- **Context**: When a professional is deleted, all their service assignments should be removed.
- **Rationale**: DB-level `on delete cascade` on the `professional_id` foreign key ensures consistency without application logic.
- **Impact**: Service assignments are automatically cleaned up; the delete action only needs to delete from `professionals`.
