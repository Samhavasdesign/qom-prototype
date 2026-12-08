# QOM-3336 restructure plan (draft, Nov 30)

Made with qom-meta's `file-jira-tickets` skill. Nothing filed yet.

The repo traces were run by this session (general-purpose agents following `.claude/agents/ticket-repo-tracer.md`), not by the `ticket-repo-tracer` agent itself.

Code read: sp-fe, sp-ux-service, sp-gateway-service, sp-jobs-service, sp-notifications-service, m3-services and sp-playwright.

**Not readable:**
- sp-ext-service and sp-shared (Sam has no access).
- paypal-services and h5-services (ruled out from the map docs only).

Every "sp-ext-service: cannot tell" below needs someone with access.

## Items

The flag is `quotes-orders-list` (proposed). No list flag exists in sp-fe `feature-flags.ts` or `docs/llm/frontend/feature-flags.md`. LaunchDarkly was not checked from this session.

| # | Key | Type | Summary (new) | Flag | Blocks |
|---|---|---|---|---|---|
| 1 | QOM-3540 | Task | sp-ux-service: combined list query over quotes and orders | none | 2, 3, 4, 5 |
| 2 | QOM-3543 | Task | sp-ux-service: search by order number, exact number first (opt-in parameter) | none | 7 |
| 3 | QOM-3544 | Task | sp-ux-service: pipeline status sort, filter and counts | none | 8, 9 |
| 4 | QOM-3542 | Task | sp-ux-service: expired flag on list rows | none | 12 |
| 5 | new | Task | sp-ux-service: quick-filter parameters and counts for the list | none | 10 |
| 6 | QOM-3545 | Task | sp-ux-service: database indexes for the combined list | none | 7 |
| 7 | QOM-3546 | Task | sp-fe: Quotes & orders page with tabs and one search | quotes-orders-list | 8, 9, 10, 13, UAT, Rollout |
| 8 | QOM-3547 | Task | sp-fe: list columns and rows | quotes-orders-list | 11, 12, UAT, Rollout |
| 9 | QOM-3548 | Task | sp-fe: list filters | quotes-orders-list | UAT, Rollout |
| 10 | QOM-3549 | Task | sp-fe: list quick filters | quotes-orders-list | UAT, Rollout |
| 11 | QOM-3550 | Task | sp-fe: Quick view panel | quotes-orders-list | UAT, Rollout |
| 12 | QOM-3551 | Task | sp-fe: mark expired quotes; show and hide archived quotes | quotes-orders-list | UAT, Rollout |
| 13 | QOM-3552 | Task | sp-fe: paging, loading, empty and error states | quotes-orders-list | UAT, Rollout |
| 14 | new | UAT | UAT: Quotes & orders list | | 15 |
| 15 | new | Rollout | Roll out quotes-orders-list feature flag (pilot SCs first) | | 16 |
| 16 | new | Task | sp-fe: Remove dead code following quotes-orders-list ramp | | |
| held | QOM-3541 | Task | (totals) not touched until the scope decision | | |

## Links (first blocks second), 33 in all

- QOM-3540 blocks QOM-3543
- QOM-3540 blocks QOM-3544
- QOM-3540 blocks QOM-3542
- QOM-3540 blocks [5] sp-ux-service quick filters
- QOM-3543 blocks QOM-3546
- QOM-3545 blocks QOM-3546
- QOM-3544 blocks QOM-3547
- QOM-3544 blocks QOM-3548
- QOM-3542 blocks QOM-3551
- [5] sp-ux-service quick filters blocks QOM-3549
- QOM-3546 blocks QOM-3547
- QOM-3546 blocks QOM-3548
- QOM-3546 blocks QOM-3549
- QOM-3546 blocks QOM-3552
- QOM-3547 blocks QOM-3550
- QOM-3547 blocks QOM-3551
- QOM-3546 blocks [14] UAT, and so do QOM-3547, 3548, 3549, 3550, 3551 and 3552 (7 links)
- QOM-3546 blocks [15] Rollout, and so do QOM-3547, 3548, 3549, 3550, 3551 and 3552 (7 links)
- [14] UAT blocks [15] Rollout
- [15] Rollout blocks [16] sp-fe dead-code removal
- Cross-epic: QOM-3579 (QOM-2503's "sp-ux: hide archived quotes from the quote list by default") blocks QOM-3551. This is a link only; nothing is filed or edited in QOM-2503.

**Left out because a chain already implies them** (the skill's rule):
- QOM-3540 to QOM-3546: implied through QOM-3543.
- QOM-3540 to QOM-3547: implied through QOM-3544.
- QOM-3546 to QOM-3550 and QOM-3551: implied through QOM-3547.

**Fixed in the check:**
- QOM-3543's opt-in design means the search index (`orders_tsv`) isn't rebuilt. Matching `tracking_id` becomes its own condition, used only when the parameter is sent. So QOM-3545 no longer waits for QOM-3543.

**Scope notes that go into the descriptions:**
- **Totals:** the Total column (QOM-3547), the Total filter (QOM-3548) and the Balance due chip and "$X due" (QOM-3549 and [5]) wait for QOM-3541. Each ticket's Scope line says so. The rest of each ticket doesn't wait.
- **Orders with no QOM quote (v1):** QOM-3547 and QOM-3550 show a "No quote" tag without a source, and the row's own date. The order date and source are a fast follow.
- **QOM-3544:** its "Lost for Other Reason(s)" note is out of date for statuses (QOM-2558 renamed them in all three repos). The remaining archive-reason mismatch is QOM-2503's.
- **QOM-3542:** filed as the ticket says, a backend flag with the paid-deposit rule. If Kelli and Pauline pick computing it in sp-fe instead, it folds into QOM-3551 (question 5).

The four sp-ux-service Tasks after QOM-3540 (3543, 3544, 3542 and the quick filters) each redefine `fnc_list_orders`. They have no order between them, but their migrations can't merge at the same time. Merge one at a time.

## Trace findings by piece of work

### QOM-3540 combined list, and QOM-3545 indexes

**Repos:** sp-ux-service, then sp-fe.

**Evidence:**
- `PSQLQuotesReadRepo.java:74-75`: the list runs on one `order_state` (QUOTE or ORDER).
- `V1_4_83:47-205` is the latest `fnc_list_orders`. Its `COUNT(*) OVER ()` counts one state only.
- `V1_4_23:516-558`: a conversion leaves two rows. The QUOTE row's `tracking_id` holds the order number; the ORDER row's `tracking_id` holds the quote number.
- `projects-routing.module.ts:47-60`: Quotes and Orders are two routes to the same component.

**Indexes:** only the PK, `unique_m3_orders_id`, `unique_tracking_id` and `idx_order_state_id` exist. There is no GIN index on `orders_tsv`.

**Already there:**
- Mine / My team / Everyone and Type are server-side.
- `tracking_id` is on both rows.
- Orders with no quote are already ORDER rows.

**Row values:** these also land in QOM-3540, since they come from the same function.
- The delivery address text: the row has only `address_ship_to_id` (`OrderPaginatedDTO.java:189`).
- The originating quote's date on ORDER rows: a join on `tracking_id`, which is unique.

**Can't break:** `GET /quotes` is also used by project details (`project-details.component.ts:73`) and the client quick view (`client-quick-view.component.ts:107`). Keep the existing call working.

**sp-playwright:** `order-detail.spec.js:30,89` and `pay-by-order.spec.js:25` rely on the Orders list's row `id`. Cannot tell whether they change.

### QOM-3543 order-number search

**Repos:** sp-ux-service only.

**Evidence:** `V1_4_81:3-8`: `orders_tsv` has no `tracking_id`.

**Change (as planned):** match `tracking_id` as its own condition, only when a new request parameter is sent, instead of adding it to `orders_tsv` (adding it there, with a backfill as V1_4_81:12 did, would change today's search; see Flag-first).

**Already there:** the Orders list already finds order numbers through `source_m3_id`. Only the converted QUOTE row is missed today.

**Flag-first:** a tsv change alone would change today's released search boxes.
- The Quotes list would start matching order numbers.
- The Orders list would start matching quote numbers.

Hence the opt-in parameter above.

**Ranking:** "exact number first" needs a rank term in `fnc_list_orders`. No ranking exists today, not even for quote numbers.

### QOM-3544 pipeline status

**Repos:** sp-ux-service, then sp-fe. Playwright tests are optional.

**Already there:**
- `orders.status` is returned (`V1_4_83:73`) and is an allowed sort key (`PSQLQuotesReadRepo:42`).
- The 15 values exist in all three repos.
- sp-fe's "Status" column is Converted / Not yet converted and sorts on `tracking_id`.

**Needs:**
- A status parameter: a Set, like `order_types`.
- A rank column, because `fnc_safe_order_by` only takes column names.
- Per-status counts, following the pattern of `fnc_list_product_totals_v2` (V1_4_80:99-175).

**The "Lost for Other Reason(s)" note is stale for statuses:** QOM-2558 renamed them in all three repos.
- The remaining mismatch is in the archive-reason enums only: `quote-archive.component.ts:20` vs `SpUxServiceConstants.java:631` and `M3ServicesConstants.java:1179`.
- It belongs to QOM-2503, not here.

**Risk:** `getQuoteStatusFromString` (`OrderPaginatedDTO.java:180`) throws on any unknown text, so one bad row fails the whole page.

### QOM-3542 expiry

**Already there:**
- `expiration_date` is returned and sortable (`PSQLQuotesReadRepo.java:40-43`).
- sp-fe already has an Expiration Date column with sort.
- A GM extension writes the same column, so no separate date is needed.

**Missing:** only an "expired" flag and the paid-deposit rule. The rule needs a prepayments join and `PrepaymentStatus.SQL_PAID_STATUSES`.

**Reading A (the ticket):** sp-ux-service, then sp-fe.

**Reading B:** sp-fe computes it from the date, as `client-quick-view.component.ts:165-175` already does. sp-fe only, but the paid rule can't be applied. If B is chosen, QOM-3542 folds into QOM-3551.

### Quick filters (QOM-3549 plus a new sp-ux-service Task)

**Repos:** sp-ux-service, then sp-fe.

**Needs:**
- `fnc_list_orders` gets the chip parameters and per-chip counts.
- Its signature changes, so drop and recreate it.
- Add the new parameters to the cache key.

**Already there:** `eta_date` is returned as `header.estimatedConversionDate` (`OrderPaginatedDTO.java:95-96,182`). `order_net_value` and `order_amount_paid` are returned and sortable.

**Notes:**
- The Quotes state today includes converted quotes, so chips need `tracking_id IS NULL`.
- The list cache lives 4 hours, which matters for "today"-based chips.

### QOM-3551 archived (overlaps QOM-2503: QOM-3579, QOM-3580, QOM-3581)

**Today:**
- The list returns archived quotes with no marker.
- `is_archived` is written only by QOM's save path, and Archive has been disabled since go-live. It's probably false on every row.
- M3 sync writes only `archived_reason`, overwriting it unconditionally.

**Gaps:**
- No archive date exists anywhere. `modification_date` changes on every sync.
- There is no unarchive endpoint.

**Flag-first:** hiding archived quotes server-side by default (QOM-3579's title) would change today's list, project details, the client quick view and the e2e API calls. It needs an opt-in parameter instead.

**Archiving in M3** writes `STAT=30` and `FFI1=<reason code>` (`UpdateQuoteChgQuotOutRepo.java:99-118`). So archiving does change the pipeline status. The prototype's note says it doesn't; fix the note.

### QOM-3550 Quick view

**Repos:** sp-fe only, using existing endpoints.

**Endpoints:**
- `GET /quotes/{id}` without `useM3` reads Postgres: rooms, lines and prices, fast.
- `GET /orders/{id}/lines` is a live M3 read and heavier. It works for M3-only orders.

**Notes:**
- No endpoint returns a subtotal, so sp-fe sums it.
- sp-fe already has a `quote-quick-view` component, used inside the client quick view, that can be reused.

**Gaps for M3-only orders:**
- Order date: `QuoteHeaderGETResponseDTO` has no `orderDate`.
- Source (M3 or e-commerce): no column.

**Security note:** `GET /quotes/{id}` has no commercial-access check.

### Row values (QOM-3547)

**Already returned:** quote number, quote date (`creation_date`, already sortable), type, project, description, customer and payer (names and ids), consultant, the order number on converted quotes, and the quote number on ORDER rows.

**Not returned:**
- Address text and the originating quote's date: sp-ux-service, in QOM-3540.
- Order date (M3 ORDT is published but dropped): sp-ux-service and sp-ext-service.
- Source: m3-services (FFI6), sp-ext-service and sp-ux-service.
- A correct Amount Paid for M3-keyed orders: `order_amount_paid` is deposit-only and NULL for orders QOM didn't convert.

### QOM-3541 totals (held for the scope decision)

**A. `order_net_value` (NTAM):** sp-ux-service, then sp-fe. Cheapest.
- On orders it's the unshipped value, which falls as items ship, so "$X due" would be wrong.
- Whether quote rows hold it depends on sp-ext-service (cannot tell).

**B. Sum of line NLAM:** stays constant, and matches the ticket's wording.
- Repos: m3-services, then sp-ext-service, then sp-ux-service (with a backfill), then sp-fe.
- Four Tasks.

**C. TOPY / TOAM** (customer total with freight and tax):
- `totalOrderValue` is already published but not stored.
- Repos: sp-ext-service, then sp-ux-service, then sp-fe.
- It also falls as the order invoices.

**D. `prepayments.total_order_value` join:** sp-ux-service and sp-fe. Most rows would be empty.

**E. Sales Portal "Project Price":** this is `dashboard_projects.extended_price`, filled by a CSV import. Not usable.

## Questions, with who answers them

1. **Totals:** which figure, and is it in v1? *(Sam / Max, after WW's review; m3-services owner to confirm)* QOM-3541 waits.
2. **What marks an order with no QOM quote?** `tracking_id IS NULL` isn't safe. It needs an anti-join to the QUOTE rows. *(Pauline)*
3. **Order date and source for orders with no QOM quote:** not stored today, and they need sp-ext-service and m3-services. Keep them in v1, or show "No quote" without a source and use the row's own date? *(Sam; sp-ext-service owner for the repo work)*
4. **Amount Paid:** must it be right for M3-keyed orders and balance-due payments? *(Kelli / Pauline)*
5. **Expired:** a backend flag with the paid-deposit rule (A), or computed in sp-fe (B)? Also, is an expired quote "expired" from the start or the end of its date? *(Kelli / Pauline)*
6. **Archived, for QOM-2503's owner:**
   - make QOM-3579 an opt-in parameter, not a server-side default;
   - "archived" means `is_archived` or `archived_reason`?
   - drop the archive date from the design, or add `archived_at`?
   - QOM-3581 (sp-fe: Show archived quotes toggle, Archived badge) overlaps QOM-3551's archived half. Does QOM-3581 build them on today's list and QOM-3551 on the new one, or should one ticket do both? Neither is cancelled here.
7. **Pipeline status:**
   - does the filter apply on the Orders tab too? *(Sam)*
   - how do the 8 Lost reasons rank? *(Sam)*
   - does `orders.status` hold only the 15 values? Check with `SELECT DISTINCT status`. *(eng)*
8. **Exact number first in search:** in v1 or not? *(Sam)*
9. **Quick view source:** the Postgres path (fast) or live M3? *(Pauline / Scott)*
10. **Fold QOM-3545 into QOM-3540?** Same repo, and it can be the same PR. *(Pauline)*
11. **sp-ext-service is on several paths nobody here can read.** Whoever has access should confirm:
    - quote rows get `order_net_value`;
    - how it sets `creation_date` on rows from M3;
    - whether it forwards `orderDate` and `archivedReason`;
    - that it writes `tracking_id` only through the trigger-covered functions.
12. **sp-playwright:** add an e2e Task for the list, and does it have to pass before rollout? *(Sam / eng)*
13. **QOM-2771** (list sort SQL injection and sort/search 500s, Bug Tub) is on the same endpoint. Fix it first? *(eng)*
14. **One list or two (Max):** QOM-3540 assumes quotes and orders share one list. If Max says no, QOM-3335 stays and QOM-3540 narrows. *(Max)*
15. **An order's total, and what its balance is measured against** (added Dec 4; posted on QOM-3336, comment 75773). The v5 order page and Quick view show Total, Paid, Balance due, Shipped and Unshipped, and the mock takes the total as the sum of the lines (before freight and tax), with Balance due as that sum less Paid. A real balance includes freight and tax, so the label waits on the answer. *(Pauline)*
    - Does M3 give an order's total with freight and tax (TOPY / TOAM, option C above), or a product subtotal (sum of NLAM, option B) with freight and tax separately?
    - Is Amount Paid measured against the total with freight and tax? (Question 4 asks whether it's right for M3-keyed orders.)
    - Design either way: if only the full total, keep "Total" and have the mock add freight and tax; if both, show Subtotal, Freight and tax and Total, with Paid and Balance due against Total. Quick view's quote subtotal ("Before freight and tax") is unaffected.
16. **Can residential SCs see commercial quotes?** *(Kelli)* Added Dec 8; posted on QOM-3336, comment 75871. Today they can't (Kelli's rule, QOM-1206); Leslie wants every quote visible to both lines. If no, residential keeps Mine · Chicago showroom · All residential. If yes, residential gets Everyone with a Type filter, as commercial SCs have in v5, and two follow-ups: can they open a commercial quote or only see it in the list and Quick view, and do commercial pricing and margins stay hidden.
17. **Is the pipeline status filter worth building in v1?** *(Pauline, then Sam after testing)* Added Dec 8. QOM-3544 plans it, but no SC asked for a filter: in the Dec 1 sync Leslie and Annie asked for the column, a sort, status on New quote, and Lost quotes going away (all in v5). The case for it: Dina's Dec 3 "clean up my pipeline" (show my Possible and Lead quotes, archive the dead ones), and Leslie's January question as a forecast (Predictable quotes converting in January, with the Date filter). The Action items filter was cut on Dec 8 for repeating Home and the bell; this one repeats nothing, but sorting by status covers part of it. Sam keeps it in the prototype and checks it in the next SC session; if they never use it, it's cut.
    - Today's list call returns `orders.status` but can't filter on it (no parameter in `V1_4_83`). How much of QOM-3544 is the filter alone, without the rank column (needed for the sort) and the per-status counts (needed for the counts in the menu)?
    - If the filter waits, can the sort and counts ship without it?
18. **Model room and Service parts in the Order type filter** *(Pauline)* Added Dec 8. Leslie listed Model room, Service parts and Warranty as things SCs need to find. Warranty is an Order Type, and today's `order_types` parameter already covers it. The other two are M3's Project Element (ELNO), not order types. SCs can't set it on a quote (the field needs the projects feature and a project), but QOM syncs it onto orders from M3's order header (`GetOrderHeadDTO`) and the list already returns it (`OrderPaginatedDTO` element). v5 lists them in the Order type filter under a "Project element" heading, on Orders only, with mock data.
    - How many orders have an element set, and which values? (`SELECT element, count(*) FROM orders WHERE tracking_id IS NOT NULL GROUP BY 1`, or however orders are told apart.) If almost none do, the two options would rarely show and we should drop them.
    - Does the sync fill `element` for every order, including orders keyed straight into M3 and e-commerce orders?
    - Filtering on it needs one new condition on the list call, a Set like `order_types`. Is that as small as it looks?

## Sam's decisions (Nov 30)

- **UAT:** one UAT item, "UAT: Quotes & orders list", blocked by all 7 sp-fe Tasks.
- **Rollout:** pilot SCs first, then everyone. The old Quotes and Orders pages stay for everyone else until then.
- **Order date and source for orders with no QOM quote:** dropped from v1. Show the "No quote" tag without a source, and the row's own date. A fast follow will add both (m3-services, sp-ext-service and sp-ux-service).
- **Exact quote or order number ranks first:** in v1, as part of QOM-3543 (sp-ux-service).

## Filed (Nov 30)

**New tickets:**
- QOM-3588: sp-ux-service quick filters
- QOM-3589: UAT
- QOM-3590: Rollout
- QOM-3591: sp-fe dead-code removal

**Updated:** 12 existing tickets got the repo-first title and the Scope / Feature flag lines. QOM-3541 is untouched.

**Links:** 33 Blocks links, all read back and matching the plan.
- The UAT is blocked only by the 7 sp-fe Tasks.
- The Rollout is blocked by those 7 Tasks and by the UAT.

**Questions:** posted on QOM-3336 (comment 75432).
