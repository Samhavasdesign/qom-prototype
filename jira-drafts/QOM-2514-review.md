# QOM-2514 review: epic and child tickets against v5 (Nov 25)

Drafts only. Nothing has been posted or edited in Jira. Sam approves first.

Checked against: QOM-2514 and its 32 children (descriptions, links, status, assignee, read Nov 25), Pauline's spike write-up ([QOM-3490 feasibility and size](https://claude.ai/artifact/91HZcCrQ3cSkHuA2noSfSa), Nov 24, with Sam's answers), `CLAUDE.md` (the v5 sections) and the v5 prototype.

Prototype link used throughout: https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html

---

## 1. What's wrong with the epic today

- **U-06 full view** is listed as in scope. It's cancelled (QOM-3234, Nov 25).
- **U-07 Quote information tab** and **U-08 tab dots** are listed as "later release". The write-up supersedes both: the Quote information panel goes with the tabs (Sam: fine to lose, Nov 24), U-07's useful part becomes the facts row (U-12 piece D), and U-08 becomes the Details dots (U-14, piece I).
- **The bottom bar is missing**: U-09a to U-09d (QOM-3452, QOM-3458, QOM-3459, QOM-3460), now the biggest piece of the epic's current scope.
- **The spikes are missing**: QOM-3280 (U-09, done) and QOM-3490 (U-10, done).
- **The proposal build tickets are missing**: U-11 to U-16 and U-14b (QOM-3553 to QOM-3558, QOM-3561).
- **"Not in this epic" says save behaviour and the footer are QOM-2468.** The footer and Before you send are here now (U-09a to d). QOM-2468 keeps only the save mechanics (small synchronous requests, a count of edits).
- **"Original placeholder items"** (copy fixes, tooltips, breadcrumb, button colours, sticky pagination, autosave and orphans): Pauline asked on Nov 17 to take them out, since each is covered elsewhere (QOM-2468, QOM-3257, QOM-2499) or too vague to ticket. No reply on the ticket yet.
- **Design reference** points to v2. Latest is v5.
- **Visuals** says "use current QOM components until Spartan lands (QOM-3251)". Still right for this epic, but whether the proposal layout uses Spartan (QOM-3423) is Max's open call.
- **No mention of the flag sharing**: Max (Nov 23) wants the Quotes & orders build (QOM-3336) under the same `quote-screen-refresh` flag.

---

## 2. Draft epic descriptions

### Option A: one epic, QOM-2514 rewritten to include the proposal

> **What this is:** improvements to the quote page, where sales consultants (SCs) spend most of their time. It starts with small fixes to today's screen (room bars, line actions, rooms that stay open or closed, find in the quote, the bottom bar) and ends with the quote page proposal: no tabs, the products in the middle, and Products, Rooms and Details as tools beside them. Everything ships behind the `quote-screen-refresh` flag, with today's screen unchanged when it's off.
>
> **Why:** SCs often can't tell what QOM is doing or what's blocking them. Saves give no clear confirmation, buttons are disabled with no reason, the quote's fields are spread over four look-alike tabs with nothing saying which still need filling in, and long quotes are hard to work with. The design principle: the SC always knows what saved, what didn't and why.
>
> ## What's in it
>
> **1. Today's quote screen, refreshed** (design spec U-01 to U-05)
> * Room bars and line items (U-01, QOM-3229) and line actions: remove confirmation, Undo, Move up and down (U-01b, QOM-3361)
> * Rooms open and close and stay that way (U-02, QOM-3230)
> * "Needs attention" on a closed room (U-03, QOM-3231)
> * Find in this quote (U-04, QOM-3232)
> * Quote toolbar (U-05, QOM-3233)
> * Shared toasts with an action such as Undo (QOM-3114)
> * Product search fixes: messages and filters (QOM-3305, QOM-3306, QOM-3362), shipped without the flag
>
> **2. The bottom bar** (spike QOM-3280)
> * U-09a, the bar: save status, total, freight, Send to client (QOM-3452)
> * U-09b, Before you send, with one map of where each field lives for the "Add" links (QOM-3458)
> * U-09c, Discard reverts to the last save (QOM-3459)
> * U-09d, "Can't fix in QOM" banners, with or without tabs, and the toolbar toasts (QOM-3460)
>
> **3. The quote page proposal** (spike QOM-3490; [write-up](https://claude.ai/artifact/91HZcCrQ3cSkHuA2noSfSa); [proposal](https://claude.ai/artifact/ETZsEJHA9ZPJiz2FYA8ALt))
> * U-12, no tabs: title row and facts row; Admin: Calculations and Communications hidden or kept per QOM-3500 (QOM-3554)
> * U-13, tool column: Products, Rooms, Details, hide or show (QOM-3555)
> * U-11, Rooms tool (QOM-3553)
> * U-14, Details step 1: the four forms as sections, and the dots for missing fields (QOM-3556)
> * U-14b, Details step 2: fields regrouped by job (QOM-3561)
> * U-15, Preview PDF in a dialog (QOM-3557)
> * U-16, one-step New quote (QOM-3558)
> * QOM-3500, tab tracking in PostHog, to decide on Admin: Calculations and Communications
>
> **Order** (from the write-up): the bottom bar, the map inside U-09b, then the PDF dialog and the tab decision; the facts row and New quote next, on today's tabs; the no-tabs layout (U-12, U-13, U-14 step 1, shipped together) only after U-09a, U-02 and U-01b merge and the Angular 22 upgrade (QOM-2581) lands; then Rooms and Details step 2.
>
> **Release:** UAT QOM-3496, then the flag ramp QOM-3364 (pilot SCs first), then dead code QOM-3365.
>
> ## Not in this epic
>
> * Product search design and build: QOM-2802 and QOM-2499 (including S-04 resizable split, QOM-3217, and S-05 search header, QOM-3218)
> * UI reskin, Spartan and the top navigation bar: QOM-2546, QOM-3257 (QOM-3264), QOM-3423
> * How quotes save to M3 (small synchronous requests, a count of edits): QOM-2468
> * Quotes & orders list: QOM-3336 (same flag, its own epic)
> * Global search: its own epic, later
> * Projects: QOM-2496
>
> ## How tickets work here
>
> * **Design reference:** the [HTML prototype v5](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html). The black demo bar isn't part of the design. Ask Sam with any questions.
> * **Visuals:** the current QOM components. Whether the proposal layout uses Spartan (QOM-3423) is Max's call. Colours go through the QOM Design Audit and the reskin, not these tickets.
> * **Rollout:** behind `quote-screen-refresh`, per user, pilot SCs first.
>
> ## Due date
>
> Dec 22 covers parts 1 and 2 only. With part 3 the date moves; Pauline to set it once the Angular upgrade date is known.
>
> ## How we'll know it worked
>
> Until product analytics is in place (QOM-2583), re-ask the baseline survey questions after release. Today only 5 of 41 residential SCs are confident QOM saves their quote correctly, and 27 of 41 find it hard to locate an existing quote.

### Option B: two epics

#### B1. QOM-2514 trimmed to its current scope (keeps Dec 22)

> **What this is:** small and medium fixes to today's quote screen, where sales consultants (SCs) spend most of their time, plus the bottom bar. Everything ships behind the `quote-screen-refresh` flag, with today's screen unchanged when it's off. The bigger quote page redesign (no tabs, tool column, Details) is its own epic, [NEW EPIC].
>
> **Why:** SCs often can't tell what QOM is doing or what's blocking them. Saves give no clear confirmation, buttons are disabled with no reason, and long quotes are hard to work with. The design principle: the SC always knows what saved, what didn't and why.
>
> ## What's in it
>
> * Room bars and line items (U-01, QOM-3229) and line actions: remove confirmation, Undo, Move up and down (U-01b, QOM-3361)
> * Rooms open and close and stay that way (U-02, QOM-3230)
> * "Needs attention" on a closed room (U-03, QOM-3231)
> * Find in this quote (U-04, QOM-3232)
> * Quote toolbar (U-05, QOM-3233)
> * Shared toasts with an action such as Undo (QOM-3114)
> * The bottom bar (spike QOM-3280): the bar (U-09a, QOM-3452), Before you send with one map of where each field lives (U-09b, QOM-3458), Discard that reverts (U-09c, QOM-3459), "Can't fix in QOM" banners that work with or without tabs, and the toolbar toasts (U-09d, QOM-3460)
> * Product search fixes: messages and filters (QOM-3305, QOM-3306, QOM-3362), shipped without the flag
>
> U-09b's field map and U-09d's page-level banners are built so the redesign can drop the tabs without reworking them.
>
> **Release:** UAT QOM-3496, then the flag ramp QOM-3364 (pilot SCs first), then dead code QOM-3365.
>
> ## Not in this epic
>
> * The quote page redesign: [NEW EPIC] (spike QOM-3490)
> * Product search design and build: QOM-2802 and QOM-2499 (including QOM-3217, QOM-3218)
> * UI reskin, Spartan and the top navigation bar: QOM-2546, QOM-3257 (QOM-3264), QOM-3423
> * How quotes save to M3 (small synchronous requests, a count of edits): QOM-2468
> * Quotes & orders list: QOM-3336
> * Projects: QOM-2496
>
> ## How tickets work here
>
> * **Design reference:** the [HTML prototype v5](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html) with "Proposal layout and global search" off in the demo bar, which shows today's tabs with these changes. The black demo bar isn't part of the design. Ask Sam with any questions.
> * **Visuals:** the current QOM components. Colours go through the QOM Design Audit and the reskin, not these tickets.
> * **Rollout:** behind `quote-screen-refresh`, per user, pilot SCs first.
>
> ## How we'll know it worked
>
> Until product analytics is in place (QOM-2583), re-ask the baseline survey questions after release. Today only 5 of 41 residential SCs are confident QOM saves their quote correctly, and 27 of 41 find it hard to locate an existing quote.

#### B2. New epic: "Quote page redesign: no tabs, tools beside the quote"

> **What this is:** the [quote page proposal](https://claude.ai/artifact/ETZsEJHA9ZPJiz2FYA8ALt), built. The products are the middle of the page; Products (search), Rooms and Details open beside them from a tool column; both rows of tabs go; New quote is one short step that lands on product search. Feasibility and sizes: [Pauline's spike write-up](https://claude.ai/artifact/91HZcCrQ3cSkHuA2noSfSa) (QOM-3490, Nov 24). Almost all front end, no new M3 transactions.
>
> **Why:** building a quote today is spread over two rows of look-alike tabs, and after Create about 13 required fields wait across four of them with nothing saying which. The proposal keeps the SC on the products and shows what's missing.
>
> ## What's in it, in build order
>
> | Ticket | Piece (write-up) | Size | Can start |
> | --- | --- | --- | --- |
> | QOM-3500 PostHog tab tracking | for B | S | Now (two weeks of data needed) |
> | U-15 Preview PDF in a dialog, QOM-3557 | C | S | Now, on today's tabs |
> | U-12 facts row and hiding Admin: Calculations and Communications, QOM-3554 | D, B | S + S | After U-09b's field map (QOM-3458) and the QOM-3500 data |
> | U-16 one-step New quote, QOM-3558 | E | M | After the Q7 test; sequence with QOM-2381 and QOM-2601 |
> | U-12 no tabs + U-13 tool column, QOM-3554, QOM-3555 | F | L | After U-09a, U-02, U-01b merge and the Angular 22 upgrade (QOM-2581) |
> | U-14 Details step 1 and its dots, QOM-3556 | G, I | M + S | With F; F, G and I ship together |
> | U-11 Rooms tool, QOM-3553 | (added Nov 25) | to size | After U-13 |
> | U-14b Details step 2, QOM-3561 | H | M | After U-14 |
> | Optional: Project written to M3 at create | J | S/M | After U-16, only if needed (not ticketed) |
>
> **Depends on QOM-2514:** U-09a (the only Save), U-09b (the field map), U-02 and U-01b (same page files).
>
> **Before U-16 ships:** tell commercial and finance that Cost Center will fill on every quote.
>
> ## Not in this epic
>
> The bottom bar and today's-screen fixes (QOM-2514), the top navigation bar and back link (QOM-3264), the resizable split (QOM-3217), the Quotes & orders list (QOM-3336), global search (its own epic, later), a Payments view to replace Admin: Calculations and Communications (later), and colours (QOM-3257 and the QOM Design Audit).
>
> ## How tickets work here
>
> * **Design reference:** the [HTML prototype v5](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html) with "Proposal layout and global search" on (the default). The black demo bar isn't part of the design. Ask Sam with any questions.
> * **Visuals:** Spartan (QOM-3423) or today's components: Max's call.
> * **Rollout:** behind a flag, with today's layout untouched when it's off. Which flag is open (see decisions below).
> * **Release:** its own UAT and rollout tickets, made when the first piece is scheduled.
>
> **Due date:** Pauline to set once the Angular upgrade date is known.

**Tickets that move to the new epic in option B:** QOM-3553 (U-11), QOM-3554 (U-12), QOM-3555 (U-13), QOM-3556 (U-14), QOM-3561 (U-14b), QOM-3557 (U-15), QOM-3558 (U-16), QOM-3500 (PostHog tabs). The spike QOM-3490 is done; leave it in QOM-2514 as history, or move it so the new epic holds its own write-up (either is fine).

**Stay in QOM-2514:** QOM-3114, QOM-3229, QOM-3361, QOM-3230, QOM-3231, QOM-3232, QOM-3233, QOM-3280, QOM-3305, QOM-3306, QOM-3362, QOM-3322, QOM-3452, QOM-3458, QOM-3459, QOM-3460, QOM-3496, QOM-3525, QOM-3364, QOM-3365.

**Cancel in either option:** QOM-3235 (U-07), QOM-3236 (U-08). QOM-3234 (U-06) is already cancelled.

---

## 3. Child tickets: recommended action

"In flight" = in progress, in review or testing, or waiting on release. Those get comments, not rewrites. Tickets with embedded screenshots (U-01 to U-05, U-07) can't safely be rewritten either, so they get comments too.

| Ticket | Status · assignee | Action | Why |
| --- | --- | --- | --- |
| QOM-3114 Shared toasts | Needs testing · Pauline | **Keep** | Consistent with v5. Nothing to change. |
| QOM-3229 U-01 Room bars and line items | Needs prod release · Pauline | **Keep** | Shipping. v2 link is stale, but it's done; not worth the noise. |
| QOM-3361 U-01b Line actions | In progress · Pauline | **Keep** (optional comment) | Behaviour matches v5. v2 link is stale; a one-line comment with the v5 link is optional. |
| QOM-3230 U-02 Rooms open and close | Needs testing · Pauline | **Comment** (FYI) | U-02 lets several rooms be open (Expand all, then close one at a time) and doesn't close others when one is picked. v5's "one room at a time" only applies with the proposal layout on. U-11 wrongly says U-02 is "rooms open one at a time". Don't change U-02; fix U-11 (below). Comment draft C1. |
| QOM-3231 U-03 Needs attention | To do · unassigned | **Comment** | Still right. Add the v5 link and note the same count also feeds the Rooms tool's pill (U-11). Comment draft C2. |
| QOM-3232 U-04 Find in this quote | To do · unassigned | **Comment** | Scope lists "the full-view Rooms list" match count, which is gone with U-06. Mock count is now "1 of 21", not 26. v5 adds: finding a match opens its room without changing the room being added to. Comment draft C3. |
| QOM-3233 U-05 Quote toolbar | Triage · unassigned | **Comment** | Three entry points no longer exist or change: the full-view Rooms panel's "+ Add room" (gone; the Rooms tool's "+ Add room", U-11, takes its place), and "hidden on the Quote information and PDF preview tabs" (those tabs go in U-12). The AC "exactly one Add room button on screen at a time" can't hold once the Rooms tool is open beside "+ Add another room" (Sam to decide). Also check the blocker: QOM-3218 is now titled "S-05 · Search header: search bar, filter pills, room picker", not "the Add or Rename room form". Comment draft C4. |
| QOM-3234 U-06 Full view | Cancelled | **Clean links** | Still linked as blocking QOM-3364 and named in QOM-3365's scope. Remove the link and the mention. |
| QOM-3235 U-07 Quote information tab | Needs refinement · unassigned | **Cancel** | The tab goes with U-12 (Sam, Nov 24: fine to lose, Details is one click away; confirm with SCs in testing). Its at-a-glance part is now the facts row (U-12 piece D). Blocked by the cancelled U-06. Comment draft C5. |
| QOM-3236 U-08 Tab dots | Needs refinement · unassigned | **Cancel** (superseded) | Its two halves now live elsewhere: "one list of send rules" is in U-09b (QOM-3458), and the dots are U-14's section and Details-tool dots (piece I). The Products-tab dot has no home without tabs; U-03 and the Rooms tool's pills cover it. Comment draft C6. |
| QOM-3280 U-09 spike | Done | **Keep** | |
| QOM-3305, QOM-3306 search fixes | Needs testing · Pauline | **Keep** | Not affected. |
| QOM-3322 refinement | Done | **Keep** | |
| QOM-3362 query timeout | Needs prod release · Pauline | **Keep** | |
| QOM-3364 Flag rollout | Triage | **Edit** | Remove the QOM-3234 blocker. Decide (with the epic choice) whether U-03, U-04, U-05 block it directly or go through UAT QOM-3496, as U-01, U-01b, U-02 and U-09 do now; going through QOM-3496 is more consistent. In option A, add the proposal tickets; in option B, leave them out. |
| QOM-3365 Dead code | Triage | **Edit** | Scope lists "U-01 to U-06 (… QOM-3234)". Change to U-01 to U-05 and U-09a to U-09d (and the proposal tickets in option A). Edit draft E1. |
| QOM-3452 U-09a Bottom bar | In progress · Pauline | **Comment** | Consistent with v5 (36px buttons, tax estimate, send rules). It says "on every quote tab" throughout; worth one line that the bar is page-level, so it carries over unchanged when U-12 removes the tabs, and that "Required on Header Information" labels will come from U-09b's map. Comment draft C7. |
| QOM-3458 U-09b Before you send | Triage · unassigned | **Edit (small)** | Already includes the field location map (agreed Nov 24) ✔. Update the prototype link to v5 and add that the map also feeds the facts-row links (U-12) and the Details dots (U-14), so it's built once. Edit draft E2. |
| QOM-3459 U-09c Discard | Triage · unassigned | **Edit (small)** | "Fields on the other tabs (Essential Quote Info, Header, Shipping, Associations)" → also "or in Details (U-14)". Update the link to v5. Edit draft E3. |
| QOM-3460 U-09d Banners | Triage · unassigned | **Edit (small)** | Already says it works with or without tabs (agreed Nov 24) ✔. Only the title and AC still say "on every quote tab"; change to "on the quote page, on every tab". Update the link to v5. Edit draft E4. |
| QOM-3490 U-10 spike | Done | **Keep** | (Move or not in option B.) |
| QOM-3496 UAT quote screen refresh | Triage · Pauline | **Edit** (later) | Add U-03, U-04, U-05 as blocking when they're scheduled (its own rule). In option A, the proposal tickets too. |
| QOM-3500 PostHog tabs | Triage · Sam | **Keep; schedule now** | It's on the critical path for piece B: two weeks of data are needed before deciding on Admin: Calculations and Communications. Moves in option B. |
| QOM-3525 UAT search | Triage · Pauline | **Keep** | |
| QOM-3553 U-11 Rooms tool | Triage · unassigned | **Edit** | (1) "Depends on … U-02, rooms open one at a time" is wrong: U-02 doesn't close other rooms. Own the rule here: with the proposal layout, picking a room by its bar, the Rooms list or "Adding to" makes it the room being added to, opens it and closes the others; Collapse all and Expand all still work, and after Expand all picking another room goes back to one open (`CLAUDE.md`, v5). Keep U-02 as a dependency for the shared open/closed state. (2) No size: the spike predates Rooms, so ask Pauline. Edit draft E5. |
| QOM-3554 U-12 No tabs and facts row | Triage · unassigned | **Keep** (edit the epic line after Max decides) | Matches v5 and the write-up (D = S, B = S, F = L with U-13). |
| QOM-3555 U-13 Tool column | Triage · unassigned | **Keep** | Matches v5. Has both "blocks QOM-3217" and "relates to QOM-3217"; drop one. |
| QOM-3556 U-14 Details step 1 | Triage · unassigned | **Keep** | Matches the write-up (G = M, I = S) and `CLAUDE.md`'s required fields. Already says it replaces QOM-3236's dots. |
| QOM-3561 U-14b Details step 2 | Triage · unassigned | **Keep** | Matches (H = M). |
| QOM-3557 U-15 PDF dialog | Triage · unassigned | **Edit** | Says "can ship early … independent of removing the tabs", but is linked as blocked by U-12 (QOM-3554). Change the link to "relates to". And say where the button sits on today's tabs (Sam): suggest the quote title row, beside the ••• menu, so it's in the same place before and after U-12. Edit draft E6. |
| QOM-3558 U-16 New quote | Triage · unassigned | **Keep** | Matches v5 (four fields) and the write-up (E = M). Its open question on Primary Specifier Contact is listed below. |

---

## 4. Draft comments and edits

**C1 · QOM-3230 (U-02), FYI for Pauline, no change asked**
> FYI, no change to this ticket. In the v5 prototype, with the proposal layout on, picking a room also closes the others (one room open at a time). That rule belongs to U-11 (QOM-3553), not here, so U-02 stays as written: rooms keep their open or closed state, Collapse all and Expand all work. I've corrected U-11, which said U-02 already did this.

**C2 · QOM-3231 (U-03)**
> Latest design reference: [prototype v5](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html). U-03 is unchanged. The same count also shows as the "2 need attention" pill on each row of the Rooms tool (U-11, QOM-3553), so it's worth computing it once where both can read it.

**C3 · QOM-3232 (U-04)**
> Updates from v5 ([prototype](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html)):
> * Full view is cancelled (QOM-3234), so drop the "match count in the full-view Rooms list" from scope. Room bars keep their count.
> * A match opens its room without changing the room being added to.
> * The U-04 scenario now opens on "1 of 21 matches".

**C4 · QOM-3233 (U-05)**
> Updates from v5 ([prototype](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html)) and the Nov 25 tickets:
> * Full view is cancelled (QOM-3234), so the full-view Rooms panel's "+ Add room" goes. With the proposal layout, the Rooms tool has its own "+ Add room" (U-11, QOM-3553); it opens the same form.
> * "Hidden on the Quote information and PDF preview tabs" only applies while the tabs exist; U-12 (QOM-3554) removes them.
> * "Exactly one Add room button on screen at a time" can't hold when the Rooms tool is open next to "+ Add another room". [Sam: keep both, or hide "+ Add another room" while Rooms is open?]
> * The blocker QOM-3218 is now "S-05 · Search header: search bar, filter pills, room picker". Is the Add or Rename room form still part of it?

**C5 · QOM-3235 (U-07), then cancel**
> Cancelling. The quote page proposal removes the Quote information panel tab (U-12, QOM-3554). Sam agreed on QOM-3490 (Nov 24) that it's fine to lose with Details one click away, and will confirm with SCs in testing. The at-a-glance part of this design is now the facts row under the title (U-12, piece D): customer and region, project, order type, and expiry when it's close. Everything else is in Details (U-14, QOM-3556).

**C6 · QOM-3236 (U-08), then cancel**
> Cancelling as superseded. Both halves are now in other tickets:
> * One list of send rules, read by the Send button, its tooltip and the panel: U-09b (QOM-3458).
> * The dots: with no tabs, they go on the Details sections and the Details tool (U-14, QOM-3556, piece I in the QOM-3490 write-up), using U-09b's field map.
> * The Products-tab dot has no tab to sit on; closed rooms' flags (U-03) and the Rooms tool's pills (U-11) cover it.

**C7 · QOM-3452 (U-09a)**
> One note from the quote page proposal (QOM-3490), no change to scope: where this says "on every quote tab", the bar is page-level, so it carries over unchanged when U-12 (QOM-3554) removes the tabs. The "Required on Header Information" labels in Things to fix come from U-09b's field map, so they become "Required in Details · Ship to" without touching this ticket. Latest prototype: [v5](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html) (same bar as v2).

**E1 · QOM-3365, scope line**
> **Scope:** sp-fe. Remove the `quote-screen-refresh` flag checks and the old code they guard, added by U-01 to U-05 (QOM-3229, QOM-3361, QOM-3230, QOM-3231, QOM-3232, QOM-3233) and the bottom bar, U-09a to U-09d (QOM-3452, QOM-3458, QOM-3459, QOM-3460). Then archive the flag in LaunchDarkly.

(In option A, add U-11 to U-16 and U-14b. If QOM-3336 shares the flag, add it too or note it.)

**E2 · QOM-3458 (U-09b)**
- Design link: v2 → [v5](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html) (Footer 5 · Blocked).
- Add after the "Field location map" paragraph: "The same map is used by the facts-row links (U-12, QOM-3554) and the Details dots (U-14, QOM-3556), so build it as a shared file, not inside the panel (piece A in the QOM-3490 write-up, size S)."

**E3 · QOM-3459 (U-09c)**
- Scope bullet: "…any edited fields on the other tabs (Essential Quote Info, Header, Shipping, Associations), or in Details once U-14 (QOM-3556) replaces them, back to the last save…"
- Design link: v2 → v5.

**E4 · QOM-3460 (U-09d)**
- Title: "U-09d · \"Can't fix in QOM\" banners on the quote page, and the toolbar toasts".
- Scope: "on every quote tab" → "on the quote page, whichever tab is open".
- AC 1: "Each of the three cases shows its banner on the quote page (every tab while tabs exist) and keeps Send blocked."
- Design link: v2 → v5.

**E5 · QOM-3553 (U-11)**
- Replace the Depends-on line: "**Depends on:** U-13, the tool column (QOM-3555), and U-02 (QOM-3230), whose shared open/closed room state this reuses."
- Add a section after "What it does":
  > **One room open at a time (new with the proposal layout, owned here):** picking a room by its room bar, a Rooms row or the "Adding to" picker makes it the room being added to, opens it, closes the others and scrolls the quote to it. Clicking the open room's bar still closes it. Collapse all and Expand all still work; after Expand all, picking another room goes back to one open. Find in this quote (U-04) opens the rooms its matches are in without changing the room being added to. With the flag on but the proposal layout not yet shipped, U-02's behaviour stands.
- Add AC: "With the proposal layout, picking a room any of the three ways leaves only that room open."
- Change "the same rule as U-02 for room bars and the 'Adding to' picker" → "the one-room rule below".
- Add: "**Size:** to be sized (added after the QOM-3490 spike)."

**E6 · QOM-3557 (U-15)**
- Link: "is blocked by QOM-3554" → "relates to QOM-3554".
- Add under What: "Before U-12 removes the tabs, Preview PDF sits at the right of today's title row, beside the ••• menu, so it doesn't move when the tabs go. The quote panel's PDF Preview and List Price Preview tabs stay until U-12."

---

## 5. Decisions needed

**Max**
1. **One epic or two.** Option A moves the Dec 22 date; option B keeps it and moves 8 tickets. The write-up recommends B.
2. **Which flag.** Everything is behind `quote-screen-refresh`, and Max wants QOM-3336 under it too. If the proposal pieces merge behind the same flag before QOM-2514's pilot ramp, they go out with it, and turning the flag off turns them all off. Options: one flag and ramp everything together; or a second flag for the proposal (or for the no-tabs layout only, piece F), so QOM-2514 can ramp in January without it. Pieces C (PDF dialog), D (facts row) and E (New quote) can ship on today's tabs either way.
3. **Spartan or today's components** for the proposal layout (QOM-3423). Already open in the write-up.

**Sam**
4. Cancel U-07 (QOM-3235) and U-08 (QOM-3236) as superseded?
5. Take the "original placeholder items" out of the epic, as Pauline asked on Nov 17? If "copy fixes and tooltips" meant something not covered by U-01 and U-09b, it needs its own ticket.
6. U-05's Add room rule with the Rooms tool open (C4).
7. Where Preview PDF sits before the tabs go (E6).
8. U-16: Primary Specifier Contact on the New quote form or not (open in QOM-3558; QOM-1032 depends on it).
9. U-11 owning "one room open at a time" (E5), and asking Pauline to size U-11.

**Waiting on others (not decisions):** the Q7 test customer from Kelli; Kelli and CSS on who uses Admin: Calculations and Communications; QOM-3500 scheduled now so its two weeks of data are in before piece B; telling commercial and finance before Cost Center fills on every quote (U-16).

---

## Summary

The epic's description predates the bottom bar, the spike and the proposal: it still lists the cancelled full view (U-06) and the superseded U-07 and U-08, points to v2, and says the footer belongs to QOM-2468. Section 2 has both rewrites: option A folds the proposal in and gives up Dec 22; option B trims QOM-2514 to today's-screen fixes and the bottom bar (keeping Dec 22) and moves U-11 to U-16, U-14b and QOM-3500 to a new epic, which the write-up recommends. Of the 32 children, the in-flight ones (U-01, U-01b, U-02, U-09a, toasts, search fixes) are consistent with v5 and need at most an FYI comment. U-07 and U-08 should be cancelled. U-03, U-04 and U-05 need comments, mostly to drop full-view references. QOM-3364 and QOM-3365 still name the cancelled U-06. Among the new tickets, U-11 wrongly credits U-02 with "one room open at a time" and has no size, and U-15's "blocked by U-12" link contradicts its "ship early" note. U-09b already has the field location map and U-09d already works with or without tabs, as agreed. Max needs to decide the epic split and, tied to it, whether the proposal gets its own flag so QOM-2514 can ramp in January without it.
