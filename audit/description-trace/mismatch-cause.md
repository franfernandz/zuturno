# Mismatch Cause — `description`

## Finding 1: `ProfileInput` type is non-nullable (string vs string | null)

| Artifact | Declaration | Nullable? |
|---|---|---|
| DDL (`description text`) | `text` | ✅ Yes (nullable, no NOT NULL) |
| `Commerce.description` | `string \| null` | ✅ Matches |
| `CommerceInput.description` | `description?: string` | ✅ Matches (optional = undefined = treated as null at insert) |
| **`ProfileInput.description`** | **`description: string`** | **❌ Non-nullable** |

**Root cause:** `ProfileInput` (types.ts:30–33) declares `description` as a plain `string` (required, non-nullable), but the DDL column is `text` (nullable). The action `update-profile.ts` handles this correctly at runtime by coercing empty strings to `null` with `description.trim() || null`, but the type itself is wrong.

**Impact:** None at runtime — `ProfileInput` is **dead code**. It is defined in `types.ts` and re-exported from `index.ts`, but **never used as a parameter type** in any function signature. Both `updateProfile` and `createCommerce` receive raw `FormData`, not `ProfileInput` or `CommerceInput`. The mismatch is latent.

---

## Finding 2: Search does not filter by `description`

| File | Line | Columns searched |
|---|---|---|
| `search-commerces.ts` | 19–21 | `name, city, state, country` |

`description` is selected in the query result (`search-commerces.ts:18`) but **excluded from the `.or()` filter**. This means a commerce won't appear in search results when the query matches words in its description.

**Root cause:** Design decision (or oversight) when building `search-commerces.ts`. The filter clause only covers `name, city, state, country`. Description text is typically longer and noisier for search, but its exclusion is not documented or commented.

**Impact:** Users searching for keywords that only exist in a commerce's description will not find it.

---

## Finding 3 (documentation): DDL is not in `docs/DB_SCHEMA.md`

`docs/DB_SCHEMA.md` is empty. The only DDL reference is in `executions/slice-03-commerce/output.md:76`. This is not a code mismatch but makes future auditing harder.
