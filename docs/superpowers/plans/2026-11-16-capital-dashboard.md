# Capital dashboard

User requested direct implementation of a capital-building app for current monthly income20–30k and target45–50k, preserving customization and minimal typing.

Completed:
- Tracked net assets: present PLN balances plus manual off-account assets minus manual liabilities, with explicit scope; no claim of historical net-worth growth.
- Monthly external inflows vs editable50k default goal and cashflow surplus, separate from current balances.
- User-chosen allocation percentages and reserve; no default investment recommendation or automatic transfers.
- Editable manual portfolio and liabilities in PLN, presets for names, deliberate two-step removal.
- Arithmetic scenario of inflows, expenses, one-off purchase and12/24/36months. Initial assumptions from previous calendar month, rounded to PLN; zero returns, no inflation assumption.
- Inflow counterparties and comparison of income/cost growth using matched periods.
- Demo salary25k, earlier demo months progressively smaller; no user's real income imported.
- Shared PLN set for aggregate analytics/budgets. Account/history/detail formatting preserves original currency.

Verification:52tests pass; production build passes with existing bundle-size advisory. Browser tested390px: dashboard, scenarios, asset create/edit/remove. Reviewer currency aggregation finding fixed. Preferences and manual portfolio remain local to this browser, no database migration. Market integrations, actual portfolio returns and historical wealth snapshots are not implemented by this change.
