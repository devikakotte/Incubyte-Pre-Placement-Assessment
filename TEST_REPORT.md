# Test Report — CarDeal

This file must be filled in with **real** results after you run the
backend test suite locally. Do not fill in "all pass" without actually
running `npm test` — see the honesty requirement in the root README's
"My AI Usage" and "Running Tests" sections.

## How to generate this report

```bash
cd backend
npm install
npm run db:init          # or apply database/schema.sql via psql
npm test                 # or: npm run test:coverage
```

Paste the actual terminal output (or a summary of it) below.

## Environment

- Date run: _fill in_
- Node.js version: `node -v` → _fill in_
- PostgreSQL version: _fill in_
- OS: _fill in_

## Suite Summary

| Suite | File | Pass/Fail | Notes |
|---|---|---|---|
| Auth | `tests/auth/auth.test.ts` | _fill in_ | registration, login, JWT middleware |
| Vehicles | `tests/vehicles/vehicles.test.ts` | _fill in_ | CRUD, search (single & combined filters) |
| Purchase | `tests/purchase/purchase.test.ts` | _fill in_ | includes the concurrency/race test |
| Restock | `tests/restock/restock.test.ts` | _fill in_ | admin-only, quantity validation |
| Authorization | `tests/authorization/authorization.test.ts` | _fill in_ | full CUSTOMER/ADMIN role matrix |

## Full Output

```
(paste the full `npm test` output here)
```

## Coverage (optional)

If you ran `npm run test:coverage`, paste the coverage summary table
here (or attach the generated `backend/coverage/` report).

```
(paste coverage summary here)
```

## Known Failures / Flakiness

Document anything that failed, was skipped, or was flaky here, along
with your diagnosis. An honest "3 tests failed because X" is far more
valuable — and more credible — than a report claiming a suite that was
never run passed cleanly.
