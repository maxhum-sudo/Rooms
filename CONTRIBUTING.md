# Contributing to Rooms

## Git workflow

1. Write spec in `docs/specs/` → status `approved`
2. Branch: `feat/SPEC-NNN-short-name`
3. Implement with conventional commits referencing SPEC/REQ IDs
4. Verify against spec test plan
5. Merge to `main`; update traceability matrix

## Commit format

```
<type>(<scope>): <description> (SPEC-NNN)
```

Types: `feat`, `fix`, `docs`, `refactor`, `test`, `chore`

## PR checklist

- [ ] Spec link in description
- [ ] REQ IDs satisfied
- [ ] Test plan items checked
- [ ] No secrets in diff
