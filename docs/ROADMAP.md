Slice 01 — Foundation

Infra pura.

Output:

repo scaffold
next setup
supabase setup
route groups
base layouts
design tokens
logging
toasts
error boundaries

Sin features.

Slice 02 — Auth Core

Output:

signup
login
logout
password recovery
session guards
middleware
public/private routing

Cierra identidad.

Slice 03 — Commerce Core

Output:

commerce creation
slug generation
profile config
contact data
location data
branding
notification preferences

Acá nace el negocio.

Slice 04 — Services Engine

Output:

service CRUD
duration
buffers
pricing
activation

Separa lógica de servicio.

Slice 05 — Professionals Engine

Output:

professional CRUD
service assignments
activation
category mapping

Separa actores operativos.

Slice 06 — Availability Engine

Output:

weekly rules
blocked times
slot computation
availability calculation

Este es importante aislarlo.

No mezclar con booking.

Slice 07 — Public Discovery

Output:

landing page
commerce search
commerce public pages
service listing
professional listing

Entrada pública.

Slice 08 — Booking Engine

Core absoluto.

Output:

reservation creation
state lifecycle
customer creation/deduplication
double-booking prevention
cancellation
slot locking

Este slice es el corazón.

Slice 09 — Calendar Engine

Output:

calendar visualization
day/week navigation
booking rendering
status rendering
manual booking
complete booking
cancel booking

Backoffice operativo.

Slice 10 — Notification Engine

Output:

confirmation emails
reminders
cancellations
template system
dispatch logic
idempotency

Comunicación.

Slice 11 — Export Engine

Porque dijiste XLS.

Output:

weekly export
monthly export
filters
xlsx generation

Esto es feature real.

Debe tener slice.

Slice 12 — Hardening

Output:

full QA
mobile QA
security QA
performance QA
production audit

Release candidate.