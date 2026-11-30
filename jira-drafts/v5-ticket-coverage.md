# v5 prototype: Jira ticket coverage (Nov 25, 2026)

Read-only check. Nothing in Jira was edited, commented, linked or moved.

**What I read:** CLAUDE.md's v5 notes, "Control heights" and "What is built (v2)". In Jira (ww-software, project QOM): the child lists of QOM-3562, QOM-3257, QOM-3336, QOM-2514, QOM-2499, QOM-2802, QOM-2613, QOM-2503 and QOM-2553 (summary and status only); keyword JQL for conversion, no charge, deposit, payment log, Communications, Admin: Calculations, order pending, Change finish, global search, recent quotes, expired, Refresh Quote, archive, unsaved changes and stock. I grepped the descriptions of QOM-3336, 3540–3552, 3264, 3559, 3560, 3554, 3558, 3562, 2613, 3329 and 3263 for the specific v5 behaviours.
**What I didn't read:** full descriptions of the U-01 to U-05, U-09 and S-xx stories, QOM-3553/3555/3556/3557/3561, or the older payment and Communications tickets. The second page of the conversion/deposit keyword search (older, mostly payments-backend results) wasn't read. Coverage for those relies on summaries and on what the caller had already established.

## 1. Coverage by area

### Quote page
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| No tabs; title row with Preview PDF and ••• | QOM-3554 U-12 (Triage), QOM-3557 U-15 (Triage) | Covered | |
| Facts row | QOM-3554 (Triage) | Covered | Matches v5's code (`proposal.js` renderFacts: customer and region, project, order type tag, expiry only within 7 days or past). CLAUDE.md's v5 bullet still lists requested delivery and status; that note is out of date, not the ticket. (Checked by the main session.) |
| Tool column (Products, Rooms, Details, hide/show) | QOM-3555 U-13 (Triage) | Covered | |
| Rooms tool (rows, subtotal, attention pill, drag, ••• menu) | QOM-3553 U-11 (Triage) | Covered | Details not checked against v5's latest rows (subtotal, no on-screen marker). |
| One room open at a time | QOM-3553 / QOM-3230 U-02 (Needs testing) | Partly | U-02 is the accordion; whether "one at a time via pickRoom" is written into U-11 wasn't verified. |
| Details panel (one panel; regrouped by job) | QOM-3556 U-14, QOM-3561 U-14b (Triage) | Covered | |
| Things to fix "Add" opens Details at the field | QOM-3458 U-09b / QOM-3556 | Covered (assumed) | Not verified in description. |
| Full view removed | QOM-3234 U-06 (Cancelled) | Covered | Matches v5. |
| Admin: Calculations and Communications hidden | QOM-3554 piece B, QOM-3500 (Triage) | Covered | Hiding is ticketed; the replacement Payments view isn't (see Quote to order). |
| Expired quote on the quote page, pointing to Refresh Quote / GM extension | QOM-2659 P1 (To do), QOM-2617 (Triage), QOM-3554 | Partly | QOM-2659 blocks Send on an expired quote; QOM-3554 shows "expired" in red. Nothing points the SC to Refresh Quote. v5 hasn't designed it either. |
| Header Information: Status list, Expiration Date read-only | QOM-3538, QOM-3539 (Triage; expiry edit permission) | Partly | Permission tickets exist; the read-only copy and the Status list match today's sp-fe, so likely no ticket needed. |
| Line alerts hug their text; Show details switch; line visuals | QOM-3229 U-01 (Needs prod release), QOM-3361 U-01b | Covered | "Hug text" is styling. |
| Find in this quote | QOM-3232 U-04 (To do) | Covered | |
| Leaving a quote with unsaved changes asks first (Stay / Discard / Save and leave) | none found | No ticket | Shown in v5 with global search; QOM-3491 is a related re-auth bug. |
| Open quote 6000024967 with lines (`fillOpenQuote`) | n/a | n/a | Prototype-only mock behaviour. |

### Bottom bar
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Save status, total, freight, Send, badge | QOM-3452 U-09a (In Progress) | Covered | |
| Before you send panel | QOM-3458 U-09b (Triage) | Covered | |
| Discard changes | QOM-3459 U-09c (Triage) | Covered | |
| Can't-fix-in-QOM banners and toasts | QOM-3460 U-09d (Triage), QOM-3114 (Needs testing) | Covered | |
| Send to client 36px | n/a | Styling, no ticket by design | Control heights. |

### New quote
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| One-step form, four fields, Creating in M3…, opens product search | QOM-3558 U-16 (Triage) | Covered | Create failing in M3 is in the ticket but not in the prototype. |
| New quote from the top bar | QOM-3264 / QOM-3558 | Covered | |

### Quotes & orders list (epic QOM-3336)
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| One page, Quotes and Orders tabs, one search | QOM-3546 FE, QOM-3540 BE combined query, QOM-3543 BE order-number search | Covered | QOM-3546 says no "Pick up where you left off", which matches v5. |
| Columns and rows (3 kinds of row, notes) | QOM-3547 (Triage) | Covered | |
| Sorting | QOM-3547, QOM-3544 BE pipeline sort, QOM-3541 BE totals | Covered | |
| Filters (scope, Type, Pipeline status, Total, Clear) | QOM-3548 (Triage), QOM-3544 | Covered | |
| Quick filters: Conv. date passed, Closing in 2 weeks, Balance due, Not fully shipped | QOM-3549 (Triage) | Covered | |
| Quick filters: Awaiting payment, Paid, no order | QOM-3549 | Partly | QOM-3549 says they "come with the payment-states fast follow". No ticket for that fast follow was found. |
| Row states: Awaiting payment, Paid, order pending / held | QOM-3336 (description only) | No ticket | Described in the epic as needing prepayment status and the email-log send date; there's no child story, FE or BE. |
| Quick view | QOM-3550 (Triage) | Covered | |
| Expired marked; archived shown/hidden; Unarchive | QOM-3551 FE, QOM-3542 BE, QOM-2503 epic (PRD QOM-3103 Needs review, spike QOM-3324) | Covered | Unarchive depends on QOM-2503; Archive Quote has been off since QOM-1152. |
| Paging, rows per page, loading, empty, error | QOM-3552 (Triage) | Covered | |
| No-total version | QOM-3541 (Triage) | Covered | Described in the BE totals story. |
| Commercial access flag | QOM-3548, QOM-3336 | Covered | |
| DB indexes | QOM-3545 | Covered | Backend only. |
| Table header colours, chips, bronze accent | n/a | Styling, no ticket by design | |

### Home
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Home replaces Welcome: tiles, photo, greeting, Pick up where you left off | QOM-3559 (Triage) | Covered | |

### Top bar and navigation
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Top bar, current-page marker, back link, sticky | QOM-3264 (Triage) | Covered | |
| Recent quotes menu (chevron on Quotes & orders) | QOM-3264 | Covered | It's in the ticket's "Recent quotes" section and acceptance criteria. |
| Account menu | QOM-3264, QOM-2743 (Triage) | Covered | QOM-3264 says it covers QOM-2743. |
| Global search entry point (Search field, ⌘K) | QOM-3264 | Covered | The entry point only. |
| Global search palette (Clients, Projects, Quotes, Orders, Recent) | none | No ticket (expected) | QOM-3562, 3559 and 3264 all call it "its own epic, later"; no epic exists yet. |
| One "Quotes & orders" nav item | QOM-3264, QOM-3546 | Covered | |
| Responsive / breakpoints | QOM-3261 (Triage) | Covered | |
| Side nav (when the top bar is off) | n/a | n/a | It's the fallback trial; QOM-3264 replaces it. |

### Notifications
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Bell, unread count, rows that open, delete, empty state | QOM-3560 (Triage) | Covered | |

### Quote to order
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Convert to order as its own action at no charge (Before you convert, confirm, converted state, row moves to Orders) | none for the design | No ticket | Related: QOM-2392 zero line prices at no charge (Triage), QOM-3342 convert error bug (Triage), QOM-2622 specifier required to convert (Done), QOM-290 conversion status not editable (To do), QOM-2747 E2E for convert (Triage). |
| Converted quote is read-only | QOM-290 (partly) | Partly | v5 doesn't show read-only yet. |
| Paid, order pending / held on the quote page (banner, badge, Send greyed) | none | No ticket | Related backend bugs: QOM-1927 P0 charged but order not created, QOM-2788 prepayments stuck in PENDING_PAYMENT. |
| Payments view replacing Admin: Calculations and Communications | none | No ticket | QOM-3562 lists it as "later". Related: QOM-2553 deposit epic (QOM-2655 spec, Needs review), QOM-1799 Admin Calculations payment history, QOM-1825 order Communications tab, QOM-2405, QOM-2577, QOM-958, QOM-959 (all older Triage or To do). |

### Product search (QOM-2499 build, QOM-2802 design done)
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Resizable split | QOM-3217 S-04 | Covered | |
| Search header: search, pills, room picker | QOM-3218 S-05 | Covered | |
| Result rows (status line, Details tray, stock tag) | QOM-3219 S-06 | Partly | The stock tag on result rows is a PRD change that still needs engineering's agreement on cost; not verified in S-06. |
| Filter values merged | QOM-3216 S-03 | Covered | |
| Filters before typing, stay set; no-results/error states | QOM-3306, QOM-3305 (Needs testing) | Covered | |
| Quantity on result rows, multiples | QOM-3222 S-09 | Covered | |
| Scroll to added line | QOM-3223 S-10 | Covered | |
| Typo tolerance | QOM-3225 S-12 | Covered | |
| ATP and delivery on quote lines | QOM-3226 S-13 | Covered | |
| Required parts on add (concept) | QOM-3228 S-16 | Covered | |
| Service parts ranked below sellable | QOM-3215 S-02 → QOM-3307 (Done, Kyle) | Covered | S-02 was replaced by QOM-3307, which ranks the intended product above service parts, samples and discontinued items. Shipped. |
| Can't-add reasons in results | QOM-3221 S-08 → QOM-3304 (Done) | Partly (decided) | Duplicate of QOM-3304: discontinued items show and can't be added. Nick (Nov 14): in-development (status 10) stays hidden per the PRD; the Hide filter and the notice at the add are out of scope. v5 still shows in-development items and the Hide filter, so the prototype is ahead of the decision. |
| Old 12-digit JDE codes | QOM-3224 S-11 | Not building (decided) | Kyle (Nov 12): search by SKU as today; the JDE alias map (M3 MMS025) isn't in QOM and ingesting it is out of scope. v5 still matches JDE codes, so the prototype is ahead of the decision. |
| Search as you type vs Enter | S-05 (assumed) | Unclear | The PRD's provisional decision is Enter only; v5 shows type-ahead as the ideal. |

### Change finish (epic QOM-2613, In Progress)
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Design | QOM-3329 (Done), QOM-3263 (Done) | Covered | |
| Data / target-SKU matching | QOM-2953 (Done), QOM-3265 (On hold), QOM-3346 (Triage) | Covered | Data replication only. |
| FE and BE build (dialog, 3 steps, apply in place, Undo, payment-link warning) | none | Partly (epic only) | The epic has acceptance criteria but no build stories. Its AC 6 and 17–20 (estimated time, progress banner, locked lines, partial failure) contradict v5's Nov 17 model, where lines are replaced in place and saved by Save, and there's no banner, locking or partial failure. AC 10's after-apply summary is v5's green note with Undo. |

### Styling (QOM Design Audit)
| Feature | Ticket(s) | Coverage | Note |
|---|---|---|---|
| Theme tokens | QOM-3258 (Triage) | Covered | |
| Spartan components | QOM-3251 (Triage) | Covered | |
| Storybook | QOM-3259 (Triage) | Covered | |
| Navy and gold trials, colour pass, room-bar greys | n/a | Styling, no ticket by design | Navy isn't adopted for v1. |
| Badges (one pill spec) | n/a | Styling, no ticket by design | |
| Field focus (bronze 1px) | n/a | Styling, no ticket by design | |
| Page margins | n/a | Styling, no ticket by design | |
| Page titles (serif 30/36) | n/a | Styling, no ticket by design | |
| Control heights (32/36/40 tokens) | n/a | Styling, no ticket by design | |
| Bronze links and hover | n/a | Styling, no ticket by design | |
| Filter pill states matching across screens | n/a | Styling, no ticket by design | |
| Cards and shadows on the left pane | n/a | Styling, no ticket by design | Not yet in the audit. |

## 2. No ticket (probably need one)
- **Convert to order at no charge as its own action** (Before you convert, confirm, converted state). Suggested epic: a new quote-to-order epic, or QOM-3562.
- **Paid, order pending / Paid, order held on the quote page.** Suggested epic: the same quote-to-order epic (it pairs with QOM-1927 and QOM-2788).
- **Payment states in the list** (Awaiting payment, Paid order pending or held rows, and the "Paid, no order" chip): the "payment-states fast follow" that QOM-3549 points to. Suggested epic: QOM-3336, as an FE and BE pair.
- **Payments view replacing Admin: Calculations and Communications.** Suggested epic: QOM-2553 or a new payments epic; QOM-3562 calls it "later".
- **Change finish build stories** (FE dialog and BE swap), with the epic's AC brought into line with v5. Suggested epic: QOM-2613.
- **Unsaved-changes guard when leaving a quote** (Stay / Discard / Save and leave). Suggested epic: QOM-3562 or QOM-3264.
- **Expired quote on the quote page pointing to Refresh Quote / GM extension.** Not designed yet. Suggested epic: QOM-3562 alongside QOM-2659.
- **Global search palette.** Expected: it needs its own epic, which doesn't exist yet.

## 3. Couldn't determine
- Whether S-05 or S-06 include search-as-you-type and the stock tag on result rows.
- Whether U-11 or U-02 specify "one room open at a time".
- Whether U-09b covers "Add" opening Details (as opposed to the old tabs).
- S-01, S-07 and S-15 don't appear under QOM-2499 (numbering gaps); they may have been deleted or moved.
- The second page of the conversion/deposit keyword search wasn't read; it held older results sorted by last update.
