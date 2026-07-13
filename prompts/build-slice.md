Read AGENT.md and all product docs before execution.

Build only the requested slice.

Rules:

- Respect domain boundaries.
- Respect business rules.
- Respect database schema.
- Do not invent new product features.
- Do not alter scope.
- Do not copy legacy code.
- Keep architecture modular.
- Keep implementation production-safe.

After completing the slice:

1. Generate:
   - output.md
   - decisions.md
   - blockers.md

2. Stop execution.

3. Wait for QA.