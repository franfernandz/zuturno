# Source Locations — `description` in commerces domain

## DDL (canonical schema)

| File | Line | Definition |
|---|---|---|
| `executions/slice-03-commerce/output.md` | 76 | `description text,` — nullable, no default |

---

## Type definitions

| File | Type | Line | Declaration |
|---|---|---|---|
| `src/domains/commerce/types.ts` | `Commerce` | 6 | `description: string \| null;` |
| `src/domains/commerce/types.ts` | `CommerceInput` | 27 | `description?: string;` |
| `src/domains/commerce/types.ts` | `ProfileInput` | 32 | `description: string;` |

## Barrel export (index.ts)

| File | Line | Export |
|---|---|---|
| `src/domains/commerce/index.ts` | 4 | `ProfileInput` (re-exports the type) |

## Actions (reads from FormData)

| File | Action | Line | Usage |
|---|---|---|---|
| `src/domains/commerce/actions/create-commerce.ts` | `createCommerce` | 20 | `formData.get("description")` — reads raw string |
| `src/domains/commerce/actions/create-commerce.ts` | `createCommerce` | 32 | `description: description.trim() \|\| null` — coerces to null |
| `src/domains/commerce/actions/update-profile.ts` | `updateProfile` | 16 | `formData.get("description")` — reads raw string |
| `src/domains/commerce/actions/update-profile.ts` | `updateProfile` | 26 | `description: description.trim() \|\| null` — coerces to null |

## Form components

| File | Component | Line | Usage |
|---|---|---|---|
| `src/domains/commerce/components/CreateCommerceForm.tsx` | `CreateCommerceForm` | 24–30 | `<Field.Label>`, `<Textarea name="description">` — no `required` |
| `src/domains/commerce/components/ProfileForm.tsx` | `ProfileForm` | 28–34 | `<Field.Label>`, `<Textarea name="description">` — pre-filled with `commerce.description ?? ""` |

## Selects

| File | Function | Line | Usage |
|---|---|---|---|
| `src/domains/commerce/lib/get-commerce.ts` | `getCommerceByOwner` | 14 | `.select("*")` — includes `description` implicitly |
| `src/domains/commerce/lib/get-commerce.ts` | `getCommerceBySlug` | 28 | `.select("*")` — includes `description` implicitly |
| `src/domains/discovery/lib/search-commerces.ts` | `searchCommerces` | 18 | `.select("id, name, slug, description, city, state, country")` — explicit |

## Search filter

| File | Line | Pattern |
|---|---|---|
| `src/domains/discovery/lib/search-commerces.ts` | 19–21 | `name.ilike.%{q}%,city.ilike.%{q}%,state.ilike.%{q}%,country.ilike.%{q}%` — **does NOT include `description`** |

## Summary: all touch-points

| Layer | Files | Lines |
|---|---|---|
| Schema (DDL) | 1 | 1 |
| Types | 1 | 3 |
| Barrel export | 1 | 1 |
| Actions (reads) | 2 | 4 |
| Actions (writes) | 2 | 2 |
| Form components | 2 | 6 |
| Selects (reads) | 3 | 3 |
| Search filter | 0 | 0 (not included) |
