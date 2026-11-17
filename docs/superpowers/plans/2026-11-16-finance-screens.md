# Finance screens implementation plan

Goal: Four useful screens (Start, Transakcje, Analiza, Plan) with floating Liquid Glass navigation, using existing React/TypeScript/Motion and data adapters.
Architecture: Shared loaded data and sheets remain in Dane; separate screen components consume derived financial data. Analysis and transaction filtering are pure tested functions. No bank API changes.
User requested direct implementation without another design approval.

- [x] Add tested analysis: six calendar months, matched elapsed days for current-month comparison, no percentage when previous baseline is zero, exclude internal transfers, round monetary totals.
- [x] Add tested transaction filtering: query normalized for Polish diacritics, direction, account and category. Preserve transfer filter behavior.
- [x] Add Start summary, searchable Transakcje, Analiza chart and category drilldown, Plan with existing editable budgets and explicitly estimated recurring payments.
- [x] Replace bottom month selector with four labeled icon tabs and separate add button; move month selection into screen header. Keep scroll state per screen and support browser Back via hash.
- [x] Verify tests/build, mobile widths, empty data, long names, large amounts, reduced motion and keyboard interaction. Review diff and prepare branch for review.

Constraints: Polish copy, existing token-based visual system, no new dependencies, no Open Banking changes, no invented financial predictions or AI advice. Plan uses existing persistent category budgets; saving goals is a later feature.
Review focus: incomplete comparison periods, zero income, transfers, search without diacritics, narrow widths and safe areas. Account filter on Start is explicitly local to Start; history owns its own filters.

Verification: 44 tests pass; production build passes. Browser checked at 320px and 390px, category drilldown, diacritic-free search and budget sheet. Physical iPhone testing remains a user-device check. Reviewer findings (drilldown filter reset and Polish amount search) fixed. Build reports existing large bundle warning.
