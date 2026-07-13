Read AGENT.md and QA_PROTOCOL.md.

Audit the completed slice.

Validate:

- functional correctness
- edge cases
- regressions
- business rule compliance
- architecture compliance
- design consistency

Generate:

/qa/reports/{slice-name}-report.md

If QA fails:
stop all future execution.

If QA passes:
approve next slice.