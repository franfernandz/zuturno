# Fix Recommendation — `description`

## Fix 1: Make `ProfileInput.description` nullable

**File:** `src/domains/commerce/types.ts:32`

**Change:**
```diff
 export type ProfileInput = {
   name: string;
-  description: string;
+  description: string | null;
 };
```

**Rationale:** Aligns the type with the DDL (`text` = nullable). Although `ProfileInput` is currently dead code, fixing it prevents future bugs if someone starts using it as a parameter type. The sibling type `Commerce.description` already uses `string | null` — `ProfileInput` should follow the same convention.

---

## Fix 2 (optional): Add `description` to search filter

**File:** `src/domains/discovery/lib/search-commerces.ts:19–21`

**Change:**
```diff
   .or(
-    `name.ilike.%${q}%,city.ilike.%${q}%,state.ilike.%${q}%,country.ilike.%${q}%`,
+    `name.ilike.%${q}%,description.ilike.%${q}%,city.ilike.%${q}%,state.ilike.%${q}%,country.ilike.%${q}%`,
   )
```

**Considerations:**
- **Pro:** Makes commerces discoverable by their description text.
- **Con:** Description fields are typically longer and noisier, which may return less relevant results. Consider adding a relevance penalty or keeping `description` excluded if the intent was to search only by identifiers.
- **Recommendation:** If search recall is important for the use case, include `description`. If precision matters more, leave it out and document the decision with a comment:

```typescript
// Intentionally excluding `description` from the filter to avoid noisy results.
```

---

## Fix 3 (infrastructure): Populate `docs/DB_SCHEMA.md`

Copy the canonical DDL from `executions/slice-03-commerce/output.md:70–93` into `docs/DB_SCHEMA.md`. This is not a code fix but prevents future confusion about the authoritative schema reference.
