# New tickets: drafts for review (Nov 25)

Nothing here is in Jira yet. On Sam's OK: tickets 1 and 2 go under QOM-3562 (Quote page redesign); ticket 3 is a new epic with stories 3a to 3c under it. All unassigned, no sprint, status Triage.

---

## 1. U-17 · Ask before leaving a quote with unsaved changes

**Epic:** QOM-3562 · **Type:** Task

**Design reference:** [HTML prototype v5](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html). Open the quote, change a quantity, then open another quote from global search (⌘K) or Recent quotes in the top bar. The black demo bar isn't part of the design. Reach out to Sam with questions.

### Why

With the top bar (QOM-3264), global search and Recent quotes, there are more ways to leave a quote than before, and each is one click. An SC who leaves with unsaved edits should never lose them by accident, and shouldn't have to go back to save them either.

### What

* Leaving the quote page with unsaved changes, by any route (top bar links, global search, Recent quotes, the "‹ Quotes & orders" back link, the browser's back button), opens a dialog first:
  * Title: "Leave without saving?"
  * Body: how many changes ("3 lines changed", or "Unsaved changes", the same wording as the bottom bar's save status).
  * Buttons: **Stay** (closes the dialog, nothing changes), **Discard and leave** (drops the changes, then goes), **Save and leave** (saves, then goes once the save succeeds).
* If Save and leave fails, the SC stays on the quote and sees the bottom bar's "Save failed" state. They don't leave.
* While freight is calculating, Save is locked (U-09a), so Save and leave is greyed with the same tooltip.
* Closing the tab or reloading keeps the browser's own warning; browsers don't allow a custom dialog there.
* Today's leave-page check (`CanDeactivateGuard`) already asks when there are unsaved edits. This replaces its wording and adds Save and leave.

### Acceptance criteria

- [ ] Every way of leaving the quote page with unsaved changes opens the dialog first.
- [ ] Stay keeps the SC on the quote with their changes.
- [ ] Discard and leave drops the changes and goes to where the SC clicked.
- [ ] Save and leave saves, then goes; a failed save keeps the SC on the quote with the error.
- [ ] With no unsaved changes, leaving needs no confirmation.

### Depends on

U-09a (QOM-3452) for the save status and the single Save. Behind the same flag as the rest of QOM-3562.

### Out of scope

The browser's own close-tab warning, and Discard changes on the quote itself (U-09c, QOM-3459).

---

## 2. Design: tell the SC a quote has expired, before they send it

**Epic:** QOM-3562 · **Type:** Task (design) · **Assignee:** Sam (when picked up)

### Why

When an expired quote is sent, the client lands on checkout's "quote expired" page (QOM-2659, P1). Nothing on the quote page warns the SC first. Residential quotes expire after 30 days, so this happens often. Today the fix is Refresh Quote (in the ••• menu) or a GM extending the date.

### What to design

* How the quote page shows that a quote has expired: the facts row already shows "Expired Nov 29" in red (U-12); decide whether that's enough or a banner is needed.
* What Before you send says: likely a Things to fix item, "This quote expired on Nov 29", with **Refresh quote** as its action, and a note that a GM can extend it instead.
* Whether Send to client is blocked or only warned on an expired quote (check with Kelli and Pauline what M3 and checkout allow).
* What Refresh Quote changes (prices, dates) and how the SC sees that before and after.

### Output

An update to the v5 prototype and a build ticket under QOM-3562.

### Open questions

* How many open quotes are past expiry today (Kelli or Pauline).
* Can an SC send an expired quote at all, or should it be blocked like the other Things to fix items?

### Related

QOM-2659 (checkout's expired page), U-12 QOM-3554 (facts row), U-09b QOM-3458 (Things to fix).

---

## 3. Epic: Quote to order

**Type:** Epic · **Summary:** 🏗️ Quote to order: converting quotes, paid deposits and payments

### What this is

How a quote becomes an order in QOM, shown on the quote page: converting a no-charge quote, the gap between a client paying the deposit and M3 creating the order, and one place to see what's owed and what's been paid. Designed in the [v5 prototype](https://samhavasdesign.github.io/qom-prototype/qom-product-search-prototype-v5.html) on Nov 25, from backend research. Mostly backend and M3 work; not sized yet.

### Why

* Nobody creates an order directly in QOM. An order comes from the client paying the deposit through Send to client's checkout link, from the SC converting a no-charge quote, or from M3 itself. SCs can't see which of these has happened, or when it's stuck.
* After a client pays, QOM asks M3 to create the order, retrying every 5 minutes for up to 24 hours. If M3 rejects it, the payment waits for someone to release it by hand. Today the SC can't see either state.
* Kelli (Nov 25): SCs ask more often why a client was charged a specific balance-due amount on an order than about deposits on quotes; payment information should live on both the quote and its converted order.

### What's in it

* 3a. Convert to order at no charge (below)
* 3b. Paid, order pending and Paid, order held on the quote page (below)
* 3c. Payments view (below)

### Not in this epic

* The same states in the Quotes & orders list: QOM-3336 (ask Pauline whether that's its own ticket there).
* Deposit amounts and overrides: QOM-2553 (Nick).
* The quote page layout: QOM-3562.

### How tickets work here

Design reference: the v5 prototype (demo bar: the Pricing and Deposit selects show each state). Ask Sam with any questions. Unassigned, no date.

---

### 3a. Convert to order at no charge

**What v5 shows:** on a quote at no charge (Samples or Warranty Replacement), the bottom bar's Send to client becomes **Convert to order** with a package icon. Before you send becomes "Before you convert". A Sales order at no charge is a blocker ("Sales orders can't convert at no charge"), as the backend allows Samples and Warranty Replacement only. A click opens a confirm (order type, lines and rooms, $0.00 charge), then "Converting in M3…", then "Converted to order 1000480117" with Open order. Afterwards: a green banner under the title, an "Order …" badge in the facts row, the button grey ("There's nothing left to convert"), and the quote moves to the Orders tab.

**Why its own action:** today QOM only relabels the button, but the backend has a separate endpoint with its own rules.

**Open:** does conversion need freight? Should the total read $0 at no charge (QOM-2392 zeroes line prices, so probably)? A converted quote is read-only in production (`isReadOnlyQuote`), which v5 doesn't show yet.

---

### 3b. Paid, order pending and Paid, order held on the quote page

**What v5 shows:**
* **Paid, order pending:** an info-blue banner ("Deposit paid Nov 25 at 2:14 PM. M3 is creating the order…"), a "Paid, order pending" badge in the facts row, Send to client grey, and a progress item (not a thing to fix) in Before you send.
* **Paid, order held:** M3 rejected the order. A red banner ("Deposit paid, but M3 couldn't create the order… Ask your CSS"), a "Paid, order held" badge, and a blocker in Before you send.

**Open:** what QOM can read today to tell these apart (payment received, no tracking id yet, M3's rejection). Pauline to check. Related bugs: QOM-1927, QOM-2788.

---

### 3c. Payments view

**What it is:** one view, on the quote and on its converted order, with what's owed and how it was worked out (deposit on a quote, balance due on an order) and what's been paid (the payment log). A tool beside Products and Details, or in the ••• menu, not a page tab. Not designed yet.

**Why:** it replaces the two page tabs the redesign has no home for. Admin: Calculations (few people use it, but some do; Kelli) and Communications (it only holds payment logs, which isn't the right home). QOM-3500's tab tracking will show how often each is opened.

**Next step:** design (Sam), after the QOM-3500 data is in. Related: QOM-2553 (deposit amount and overrides). For testing against dev, create a client of your own with made-up details (Kelli).
