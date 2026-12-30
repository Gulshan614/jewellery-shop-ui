## Summary

<!-- What does this PR add or fix, and why? Link the issue/task if there is one. -->

## Module

<!-- e.g. orders / customers / core -->

## Screenshots

<!-- Desktop and phone width (~375 px). Add ADMIN and SALES_STAFF views if they differ. -->

## How to test

<!-- Steps a reviewer can follow against the Docker backend. -->

1.
2.

## Checklist (definition of done)

- [ ] `npm run check` passes (typecheck, lint, unit tests, build) and `npm run format:check` is clean
- [ ] Tested against the real backend
- [ ] Works for ADMIN and SALES_STAFF as applicable (no 403s for staff)
- [ ] Loading, empty and error states handled
- [ ] Server field errors shown under the fields; other errors show the server message
- [ ] Related queries invalidated (including other modules affected)
- [ ] No console errors or warnings
- [ ] Responsive check done
- [ ] Destructive actions use a confirmation dialog
- [ ] Module README updated (if screens, endpoints or rules changed)
- [ ] No changes to `core/`, `app/`, config or dependencies, or they were agreed with Gulshan
