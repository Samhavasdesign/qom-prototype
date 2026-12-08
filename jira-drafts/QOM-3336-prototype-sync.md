# QOM-3336: tickets vs the `?nav=split` prototype (draft, Dec 6)

For Pauline, to re-estimate QOM-3336. **In Jira, only the prototype link has changed so far:** every ticket now points at the frozen handoff link, with a note that the prototype is the latest design (Dec 6). The ticket text stays as it is until you've re-estimated. Scope decided by Sam on Dec 6: v1 is everything in the prototype except Projects and duplicating quotes (section 1).

**What was compared:**
- **The tickets:** the descriptions of the 16 child tickets of QOM-3336 as they are in Jira today. Pauline last edited them on Dec 3, around 10 AM, and points them in QOM-3630.
- **The prototype:** v5 as of commit 394dd91 (Dec 4), opened with `?nav=split`. Its behaviour is taken from the prototype's design notes and its list code.

Not every state of the live page was clicked through. Each row below should be checked on screen before its ticket is edited.

**What the tickets describe.** Roughly the prototype of Nov 25 to Dec 1, plus three decisions made since:
- Orders tab money (Dec 1, QOM-3336 comments 75453 and 75454): "Deposit paid" in v1, with no "$X due" and no Balance due. The tickets credit this to Kelli, but the "Deposit paid" label was **Pauline's** suggestion: Amount Paid only holds the QOM deposit, balance-due payments never update it, and orders keyed in M3 have nothing. Kelli answered Pauline's question: SCs don't chase balances with it. But they'd use paid-to-date "quite a lot" to explain to clients what they've paid against the estimated total and why they were charged when, along with upcoming charges: "a financial dashboard for the SC". So the data limits v1; Kelli wants more, not less.
- Sam (Nov 30): orders with no QOM quote show no source in v1.
- Pauline and Max (Dec 3): no quote totals in v1. Quotes and Orders stay as tabs.

The prototype has moved on in about 30 commits since then (Dec 3 and 4).

## 0. Before editing anything

1. **Pin the version (done Dec 6).** The tickets link to the frozen copy, https://samhavasdesign.github.io/qom-prototype/qom-3336-handoff.html?nav=split&v1, not to v5, which changes with every push. The commit is tagged `qom-3336-handoff`. `?v1` hides Projects and Duplicate, which are out of scope.
2. **Set the handoff link's demo-bar state, so the link shows v1.**
   - Use `?nav=split`.
   - Leave "Quote totals in list" on: totals are v1 (Sam, Dec 6).
   - "Signed in as" is Residential SC by default. Say so in the tickets, and add a commercial-SC link for the Everyone view.
3. **Agree scope (section 1) with Pauline, and Max where it moves the date.** Only then rewrite the tickets (section 2) and file new ones (section 3).

## 1. Scope decisions the prototype now forces

**Sam, Dec 6: v1 is everything in the prototype except Projects and duplicating quotes.** The rows below record what each piece needs. Pauline's 50 points and Jan 8 date don't cover this; she needs to re-estimate.

Pauline's 50 points and Jan 8 date cover: page and tabs, columns, filters, quick filters, Quick view, expired and archived, and paging and states. The prototype now shows more than that. For each item: v1, a fast follow, or taken out of the handoff link.

| # | In the prototype | In the tickets | Backend need | Decision |
|---|---|---|---|---|
| 1 | **Projects as its own top-bar item and page** (`?nav=split`): a Projects list and a project record page with Quotes / Orders tabs | Not mentioned. QOM-3546 is one page, two tabs | A "project" to group by. Today that's the quote's project name, since QOM's project entity is off for SCs (open for Pauline) | **Decided (Sam, Dec 6): not in this epic.** v1 builds Quotes & orders with its Quotes and Orders tabs. In the build, the project name is plain text: it doesn't open a project from the table or Quick view, and the search has no "Open project" strip. The nav keeps today's Projects link. The handoff link (`?v1`) hides the prototype's Projects item, page and project links |
| 2 | **Needs attention group** at the top of Mine, page 1, with triage reasons (Paid, order held; Expires / Expired; Conv. date passed over 14 days), a red or amber left edge, and the Quick view alert | Not mentioned | Expiry flag (QOM-3542), conversion date (have it), payment state (prepayments join, not built) | **Decided (Sam, Dec 6): v1, all three reasons.** "Paid, order held" reads `prepayments.status` ORDER_CREATION_PAUSED, which QOM already stores (it's in the list query's prepayments join, not built). New sp-fe ticket (section 3) |
| 3 | **Last edited column and default sort**, with your own edits first and "by Riley Chen" | QOM-3547: default newest quote first, no Last edited | QOM-3571 (last-saved time) plus who saved, per user. Neither is stored | **Decided (Sam, Dec 6): ticket it in this epic, blocked by QOM-3571.** If QOM-3571 isn't done by Dec 18, v1 ships sorted newest quote first, without the column |
| 4 | **Paid "$X due" / "Paid in full"**, Balance due in Quick view and on the order page | Deposit paid only (Pauline's proposal, Dec 1; the tickets say Kelli) | M3 payment data | **Decided (Sam, Dec 6): v1 as the prototype shows it** (Paid against the total, "$X due" / "Paid in full", Balance due in Quick view). Pauline flagged this as its own piece of work: Amount Paid holds only the QOM deposit, so it needs M3's payment data, and the label waits on question 15 (does M3's order total include freight and tax). It's what Kelli asked for (comment 75454). Fallback if M3's data can't be read in time: "Deposit paid" |
| 5 | **Total column** | Waits on QOM-3541; out of v1 per Pauline | QOM-3541 | **Decided (Sam, Dec 6): v1.** Unholds QOM-3541: 3 points with M3's header total, 8 for a line sum (Pauline, Dec 3). Pick which with Pauline; the line sum moves the date about a week |
| 6 | **Specifier and Customer as two columns**, plus a Specifier filter with search and "No specifier" | Customer column with Payer beneath; no Specifier | The Primary Specifier Contact (firm and contact) in the list query, plus a filter parameter | **Decided (Sam, Dec 6): v1.** If scope has to be cut, this can be a fast follow. Needs an addition to QOM-3540 and a filter parameter |
| 7 | **Date filter**: Est. conversion by month on Quotes, Ordered on Orders | Not mentioned | Date range parameters | **Decided (Sam, Dec 6): v1.** New sp-ux and sp-fe work (section 3) |
| 8 | ~~**Action items filter**~~ (removed Dec 8; was one pill with checkboxes, OR) instead of quick-filter chips | QOM-3549 / QOM-3588 (both cancelled Dec 8): single-select chips | None now (QOM-3588 cancelled) | **Removed (Sam, Dec 8): out of the prototype and out of v1. QOM-3549 and QOM-3588 are cancelled.** Annie (SC feedback, Dec 8): the filter repeated Home and the notification bell, which already show what's expiring and what to follow up, and the list is for finding a quote quickly (by specifier, customer, description or project). The row notes (Awaiting payment, Paid, order held, Conv. date passed), the Expires column and the Needs attention group (item 2) stay. The frozen handoff link (`qom-3336-handoff.html`) still shows the filter until it's re-cut. Was (Sam, Dec 6): v1, every option the prototype has, each shipping when its data did |
| 9 | **Lost and archived view** (Lost hidden by default; a toolbar button opens a separate view) | QOM-3551: "Show 11 archived" toggle in the count row | A "hide Lost" default (status filter) plus QOM-3579 for archived | **Decided (Sam, Dec 6): Lost view now, archived later.** v1 hides Lost by default and has the "Lost and archived" view with Lost quotes in it. Archived quotes join when QOM-3579 lands (Pauline's split) |
| 10 | **Quick view actions**: Archive, Duplicate, and editing Pipeline status and Est. conversion | Open quote and Copy quote # only | Archive is off since go-live (QOM-1152, QOM-2503); Duplicate is greyed out in production; edits write to M3 without the quote open | **Decided (Sam, Dec 6): Archive and the Pipeline status / Est. conversion edits are v1; Duplicate is out of scope.** Archive needs QOM-2503's backend (QOM-3579), so it ships together with the archived half of the view. The edits write to M3 without the quote open (ask Pauline) |
| 11 | **The single order's page** (the read-only record opened from an order number; not the Quotes & orders list, which is one page with tabs, QOM-3546) | Not in this epic | Order header, lines, deliveries | **Decided (Sam, Dec 6): v1.** New tickets (section 3): an order read for the header, lines, deliveries and contacts, and the sp-fe page. Shares the money question with item 4 |
| 12 | **Search inside lines** (product name and item #, "Includes …") | Not mentioned | Line-level search | **Decided (Sam, Dec 6): v1.** Needs line-level search in sp-ux |
| 13 | **Scope named by role** (Mine / Chicago showroom / All residential; My business unit / Commercial / Everyone) | Mine / My team / Everyone | Whether QOM knows each user's showroom or business unit (Pauline) | **Decided (Sam, Dec 6): v1.** Depends on QOM knowing each user's showroom or business unit (question 17) |
| 14 | **Orders with no QOM quote labelled by source** (Quoted outside QOM, Web order, Keyed in M3) | No source in v1 (Sam, Nov 30) | sp-ext-service, m3-services | **Decided (Sam, Dec 6): v1** (reverses the Nov 30 fast follow). Needs the order date and source from m3-services and sp-ext-service, and someone with sp-ext access (open question 11) |
| 15 | **Order type** beside the order date, and one Order type filter on Quotes and Orders (Dec 8: Residential, Commercial, Samples, Warranty, Showroom order, then Project element: Model room, Service parts; it replaces the Residential / Commercial chips) | Not mentioned | Order types: none new, the list call's `order_types` parameter (`p.type = ANY`) already filters by Type and the frontend sends each group's values. Project element: the rows already return `element` (synced from M3's ELNO); needs a filter condition, and a count of orders with an element | **Decided (Sam, Dec 6): v1.** Merged into one filter Dec 8 |
| 16 | **Getting back and forth**: browser Back, the "Last opened" row mark, Enter in Quick view, the breadcrumb on the quote page | Not mentioned | None | **Decided (Sam, Dec 6): v1**, as a small sp-fe ticket or part of QOM-3546 |

## 2. Changes to existing tickets

Each line is old → new. (The link swap is done: every ticket points at the frozen handoff link.)

### QOM-3546 sp-fe: page, tabs, one search
- **Nav:** "Quotes & orders" is one item, as the ticket says. The prototype's Projects item (before it, with `?nav=split`) is out of scope; today's Projects link stays as it is.
- **Search:** "on its own row, 40px, says what it searches" → in a toolbar *under* the tabs, inside the tab panel, 36px (`--control-h`), up to 560px wide. The short placeholder follows the tab ("Search quotes", "Search orders"). Matching is unchanged, and the other tab's count still follows the search.
- **Tabs never cross** (Annie, Dec 1): replace "an exact number found only on the other tab switches to it". Now the count row says where it is, with "Show it". "No quotes match. 3 orders do." stays.
- **Toolbar row 2:** scope, a hairline, then the filter pills and Clear filters (QOM-3548). Scope is named by role (item 13): Mine / Chicago showroom / All residential for a residential SC; My business unit / Commercial / Everyone for a commercial SC. Falls back to Mine / My team / Everyone if QOM can't know the showroom or business unit.
- **"Lost and archived n"** sits at the toolbar's right, Quotes only (QOM-3551).
- **New quote:** the top bar's button sits beside the links; still no New quote on the page with the top bar. Fine as written.
- **Spacing:** title to tabs 24px, tabs to toolbar 20px, rows 12px apart, toolbar to table 24px.
- **Getting back and forth** (item 16) can go here or in its own ticket (section 3).

### QOM-3547 sp-fe: columns and rows
- **Quotes columns.**
  - Old: Quote, Project (address beneath), Description, Customer (Payer beneath), Pipeline status, Total, Sales consultant, Expires.
  - New: Quote, Project, Description, Specifier, Customer, Pipeline status, Total, Sales consultant, Expires, Last edited (once QOM-3571 lands).
  - Quote: date, plus Resi. / Com. only when the view mixes both, plus Export.
  - Project: no address beneath; "—" when empty. Plain text: it doesn't open a project (Projects is out of scope).
  - Specifier: firm, with the contact beneath.
  - Customer: sold-to, with a copy button. Payer moves to Quick view, shown only when it differs.
  - Pipeline status: one row note beneath.
  - Sales consultant: My team and Everyone only.
  - Expires: the date, with "In 5 days" / "Today" in amber or "Expired" in red beneath; "—" for paid, converted and archived rows.
- **Orders columns.**
  - Old: Order, Quote, Project, Customer, Total, Deposit paid, Unshipped, Sales consultant.
  - New: Order, Project, Description, Specifier, Customer, Total, Paid ("$6,146 due" or "Paid in full" beneath), Unshipped, Sales consultant.
  - Order: date, plus the order type when it isn't a sales order.
  - Quote column removed: "From quote" is in Quick view only. Search by quote number still finds the order.
  - Unshipped: adds "2 lines backordered" or "1 line picklist printed" beneath, if the data's there (ask Pauline).
- **No Delivery address column.** Search still matches the address, and the row then shows "Delivery address …" under the description.
- **Line matches** (item 12): a search word that matches a line's product name or item # shows "Includes Avery Robe Hook in Polished Nickel · AVRH-PN" under the description.
- **Needs attention group** (item 2) sits above the rows on Mine, page 1: its own ticket (section 3), but its rows use this ticket's cells plus a red or amber left edge.
- **Sorting.**
  - Old: Quote, Pipeline, Total, Expires; second click reverses; grey arrow at rest.
  - New: only amounts and dates carry an arrow and reverse (Total, Last edited, Order date, Paid, Unshipped).
  - Project, Description, Specifier and Customer sort A to Z, one way. Pipeline status sorts most likely first, Expires soonest first, Quote newest first. They're plain labels that sort on a click; the sorted one turns bronze.
  - Default: newest first in v1 (Last edited after QOM-3571).
- **Row click** opens Quick view (unchanged). Copy buttons on the customer and description too.
- **Cells:** 12px each side and 16px at the table's outer edges. Widths are capped so every view fits at 1440 (Sam has the numbers).

### QOM-3548 sp-fe: filters
- **Old:** scope, Type, Pipeline status, Total, Clear filters.
- **New:** scope, Pipeline status, Specifier (item 6), Date (item 7), Order type (Quotes and Orders, item 15), Clear filters. No Action items filter (removed Dec 8, item 8; QOM-3549 cancelled).
- **No Type filter:** Resi. / Com. is a row label. **No Total filter** (the Total column sorts instead).
- **Scope** is a segmented control (a white segment on a grey track). Clear filters no longer resets it: no scope counts as a filter.
- **A set pill** names its value ("Status: Possible", "Specifier: 2 selected") with an × that clears just that filter.
- **Pipeline status:** Lost is hidden by default (item 9). Ticking Lost shows Lost quotes.
- **Answers the ticket's open question:** pipeline status applies on Quotes only.

### QOM-3549 sp-fe: quick filters → "Action items" (cancelled, Sam, Dec 8)
- **Cancelled.** The Action items filter is out of the prototype and v1 (item 8, after Annie's feedback). Nothing replaces it: the list keeps search, scope, Pipeline status, Specifier, Date and Order type.
- **Was:** one "Action items" filter pill with checkboxes, OR, in place of today's single-select chips. Options: Paid, order held; Payment link won't work; Can't be sent; Freight failed; Payment link expires soon; Expired; Expiring in 2 weeks; Conv. date passed; Awaiting payment; Closing in 2 weeks; No activity (Quotes); Balance due; Not fully shipped (Orders).
- **Row note:** the amber "Conv. date passed" note under the pipeline status (over 14 days) is still in the prototype. It was only in this ticket, so it has no ticket now: move it to QOM-3547 (columns) or the Needs attention ticket (section 3), or drop it.

### QOM-3550 sp-fe: Quick view
- **Facts:** the subtotal ("before freight and tax") is the first fact in the grey box, beside Order.
  - Specifier and Sold to (no Customer and Payer pair). Payer only when it differs ("Not the sold-to").
  - The header reads the full type, "Quote 6000024967 · Residential · Domestic".
  - Copy quote # is an icon by the number.
  - An order shows Subtotal, Paid ("$3,063 of $10,210"), Balance due ("Paid in full"), Unshipped, then "From quote N" as a link. An order with no QOM quote says where its quote lives (item 14): "Quoted outside QOM (quote 2374947)", "Web order · no quote" or "Keyed in M3 · no quote".
  - The project name is plain text (Projects is out of scope).
- **Keys:** Enter opens the quote ("Open quote (Enter)"). A click outside closes it and still does what it was aimed at.
- **Alert box** at the top when the quote has a Needs attention reason (item 2): the status in its colour, the action in ink, the context in charcoal, on a red or amber tint. Opened from the Needs attention group, it adds "1 of 3" and ↑ ↓ steps through the group.
- **Pipeline status and Est. conversion are fields** on open quotes (item 10): a change saves to M3 at once, with Undo; Lost asks for M3's reason, then hides the quote. Needs the backend write (section 3).
- **Foot:** Archive (Unarchive once archived) on the left, Open quote on the right. Archive asks for production's reason and sets the pipeline status to it, with Undo; it's blocked by QOM-3579, so it ships with QOM-3551's archived half. **No Duplicate** (out of scope).
- **Keep Pauline's open point:** the Postgres subtotal misses charges and kit markers. Pick the M3 path or drop the subtotal; the prototype assumes a subtotal.

### QOM-3551 sp-fe: expired and archived
- **Expired:** now its own Expires column (QOM-3547), not under the date. Otherwise unchanged.
- **Archived:**
  - Old: hidden by default, with "· Show 11 archived" / "Hide archived" in the count row.
  - New: a separate "Lost and archived" view, opened from the toolbar button ("Lost and archived 10"). It has a header ("‹ Quotes & orders", "Lost and archived quotes") and no tabs; search and filters are kept.
  - Lost quotes live there too: hidden from the list by default, not archived. Changing a Lost quote's status puts it back in Quotes.
  - An exact archived number opens the view. A search that only matches archived quotes offers "Open Archived".
  - Unarchive is in Quick view (QOM-3550).
- **Pauline's split stands:** ship expired, Lost hidden and the view with Lost quotes first; archived quotes, Archive and Unarchive join when QOM-3579 lands.

### QOM-3552 sp-fe: paging and states
- **Count row:**
  - Old: "Showing 1–50 of 104" at the footer's left.
  - New: the range is in the count row ("1–50 of 83 quotes"), shown only when it adds something (more than one page, a message, loading or an error). Otherwise it's for screen readers only.
- **Footer:** the pages are centred; Rows per page is a menu button on the right, opening upward. Unchanged otherwise.
- **Loading and error:** unchanged.

### Backend tickets
- **QOM-3540:** add the Primary Specifier Contact (firm and contact) and a search match on it (item 6), order type on ORDER rows (item 15), the total (QOM-3541), paid to date (item 4) and the order source (item 14) as their tickets land. Keep the delivery address: search still uses it. Last edited waits on QOM-3571. No project grouping (out of scope).
- **QOM-3542:** also an "expiring in the next 14 days" predicate, for the Expires column's amber and the Needs attention group (no longer for Action items, removed Dec 8).
- **QOM-3543:** no change. The "switch tabs" behaviour it fed is gone from sp-fe, but exact-first ranking stays.
- **QOM-3544:** hide Lost by default. Either the frontend sends the status set or there's a parameter; say which.
- **QOM-3588: cancelled (Sam, Dec 8).** The quick-filter parameters aren't needed: the Action items filter is out of v1 (item 8). Was: chips become a set parameter combined with OR, covering every Action items option (QOM-3549).
- **QOM-3541:** unhold (item 5). Pick M3's header total (3 points) or a line sum (8).
- **QOM-3545:** no change. Rerun EXPLAIN if a specifier join is added.

### UAT and rollout (QOM-3589, QOM-3590)
- Both already point at the frozen link, with Projects and Duplicate hidden. Write UAT steps against the inbound-call task ("a contractor calls about 484 Harbor Lane"), an SC's own follow-ups (Needs attention; the Action items filter is out, Dec 8) and a client asking about their balance (Quick view and the order page).
- QOM-3589's "covers every sp-fe Task" list grows with the new tickets in section 3.

## 3. New tickets

Names are working titles. Pauline decides how to split them and points each one.

**sp-ux-service and other backend work**
- **QOM-3541 (existing, unhold): totals.** M3's header total (3 points) or a line sum (8).
- **Payments for the list, Quick view and order page:** paid to date and balance due from M3's payment data (item 4). Blocked by question 15.
- **Specifier in the list query, search and filter** (could fold into QOM-3540).
- **Date range parameters:** Est. conversion on Quotes, Ordered on Orders.
- **Line search:** product name and item # inside a quote's or order's lines.
- ~~**Action items data** beyond QOM-3588~~: **cancelled with QOM-3588 (Sam, Dec 8).** The prepayments state (Paid, order held) is still needed for the Needs attention group (item 2) and the row notes.
- **Lost hidden by default** (could fold into QOM-3544).
- **Scope by role:** the user's showroom or business unit, if QOM can know it (question 17).
- **Order date and source for orders with no QOM quote** (m3-services, sp-ext-service).
- **Order page read:** header, lines with M3 status, deliveries, contacts.
- **Quick view writes:** Pipeline status and Est. conversion saved to M3 without the quote open; the Lost reason.
- **Last edited, blocked by QOM-3571:** last-saved time and who saved, per user.

**sp-fe**
- **Needs attention group:** heading, up to three rows plus "Show n more", fold remembered, triage Quick view with the alert.
- **Lost and archived view** (could fold into QOM-3551).
- **Quick view: Archive** (blocked by QOM-3579) **and status / conversion-date edits.**
- **Order page:** the read-only record.
- **Specifier, Date and Order type filters** (could fold into QOM-3548).
- **Getting between the list and a record:** history entries, Last opened mark, Enter in Quick view, breadcrumb.
- **Last edited column and default sort**, blocked by QOM-3571.

## 4. Prototype changes for the handoff

Since Dec 6 v1 is everything in the prototype except Projects and Duplicate, so the handoff link shows the prototype as it is, with:

- **Projects hidden (done, `?v1`):** the Projects top-bar item, the Projects page, project-name links and the "Open project" search strip.
- **Duplicate hidden (done, `?v1`)** in Quick view and on the order page.
- **To do in the ticket rewrite: fix the attribution in QOM-3547 (and QOM-3549, now cancelled):** they say "Kelli, QOM-3336, Dec 1" for deposit-only. It was Pauline's suggestion; Kelli's reply asks for more payment detail, and v1 now shows it.

## Questions for Pauline (new since the Nov 30 plan)

16. Can the list query return the Primary Specifier Contact (firm and contact) cheaply, and filter on it?
17. Does QOM know a user's showroom or business unit (for scope names)?
18. Line shipping status (backordered, picklist printed) on orders: is it readable for the Unshipped cell?
19. Later, not v1 (Projects is out of scope): is a Projects page buildable without QOM's project entity, by grouping on the project name?
