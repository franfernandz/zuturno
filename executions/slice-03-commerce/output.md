# Slice 03 — Commerce Core · Output

> Completed: 2026-07-02
> Status: ✅ Ready for QA

---

## Deliverables

### 1. Commerce Types (`src/domains/commerce/types.ts`)

| Type | Fields |
|---|---|
| `Commerce` | id, owner_id, name, slug, description, contact_email, contact_phone, website, address, city, state, postal_code, country, latitude, longitude, logo_url, brand_color, notify_email, notify_sms, created_at, updated_at |
| `CommerceInput` | name, description |
| `ProfileInput` | name, description |
| `ContactInput` | contact_email, contact_phone, website |
| `LocationInput` | address, city, state, postal_code, country |
| `BrandingInput` | logo_url, brand_color |
| `NotificationsInput` | notify_email, notify_sms |

### 2. Commerce Domain — Library

| File | Function | Description |
|---|---|---|
| `lib/slug.ts` | `generateSlug(name)` | Slugifies name, checks uniqueness in DB, appends random suffix on collision |
| `lib/get-commerce.ts` | `getCommerceByOwner()` | Fetches commerce for current user (returns null if none) |
| `lib/get-commerce.ts` | `getCommerceBySlug(slug)` | Fetches commerce by slug for public pages |
| `lib/get-commerce.ts` | `requireCommerceByOwner()` | Redirects to `/dashboard/commerce/new` if no commerce exists |

### 3. Commerce Domain — Server Actions

| Action | Supabase Operation | Redirect |
|---|---|---|
| `create-commerce.ts` | `INSERT INTO commerces` | `/dashboard/commerce/{slug}/settings` |
| `update-profile.ts` | `UPDATE commerces SET name, description` | Revalidates settings page |
| `update-contact.ts` | `UPDATE commerces SET contact_email, contact_phone, website` | Revalidates settings page |
| `update-location.ts` | `UPDATE commerces SET address, city, state, postal_code, country, lat, lng` | Revalidates settings page |
| `update-branding.ts` | `UPDATE commerces SET logo_url, brand_color` | Revalidates settings page |
| `update-notifications.ts` | `UPDATE commerces SET notify_email, notify_sms` | Revalidates settings page |

### 4. Commerce Domain — Components

| Component | Form Fields | Pattern |
|---|---|---|
| `CreateCommerceForm` | name (required), description (textarea) | `useActionState`, full-width submit |
| `ProfileForm` | name (required, pre-filled), description (textarea, pre-filled) | `useActionState`, pre-filled from commerce |
| `ContactForm` | contact_email, contact_phone, website | `useActionState`, 3 inputs |
| `LocationForm` | address, city, state, postal_code, country, latitude, longitude | `useActionState`, 2-col grid |
| `BrandingForm` | logo_url (url), brand_color (color picker) | `useActionState` |
| `NotificationsForm` | notify_email (checkbox), notify_sms (checkbox) | `useActionState`, labeled toggles |

### 5. Routes

| Route | Page | Access | Description |
|---|---|---|---|
| `/dashboard` | `dashboard/page.tsx` | Protected | Shows commerce name or prompts creation |
| `/dashboard/commerce/new` | `dashboard/commerce/new/page.tsx` | Protected | Commerce creation form (redirects if already exists) |
| `/dashboard/commerce/[slug]/settings` | `dashboard/commerce/[slug]/settings/page.tsx` | Protected | Full settings page with all 6 sections |

### 6. Dashboard Layout Updates

- Renamed `(dashboard)` route group to `dashboard/` folder (proper URL prefix)
- Added sidebar navigation: Dashboard link, Settings link (only when commerce exists)
- Dashboard home detects commerce-less state and prompts creation
- Header shows commerce name or "Dashboard"

### 7. Expected DB Schema (`commerces` table)

```sql
create table commerces (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id),
  name text not null,
  slug text not null unique,
  description text,
  contact_email text,
  contact_phone text,
  website text,
  address text,
  city text,
  state text,
  postal_code text,
  country text,
  latitude numeric,
  longitude numeric,
  logo_url text,
  brand_color text default '#18181b',
  notify_email boolean default true,
  notify_sms boolean default true,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
```

---

## Verification

- `npm run build` — ✅ Compiles & typechecks
- `npm run lint` — ✅ No errors
- Routes: `/dashboard`, `/dashboard/commerce/new`, `/dashboard/commerce/[slug]/settings`
