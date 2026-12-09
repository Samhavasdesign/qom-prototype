# Group chat reply: paid quotes, action items, mock names (Dec 9)

For the SC group chat (Kelli is in it). Replies to the Dec 8–9 messages about Needs attention, "paid, order pending", cross-tab search, and the Arrow / Avery names. Audited Dec 9 against the backend code check (read-only paragraph reframed around the stuck case; cross-tab paragraph names the new quote-number match line): "refused" softened to "didn't make it", "CSS releases it" moved into the question for Kelli (the code only says Waterworks releases it in M3), pending vs held no longer called "the same thing".

---

Thanks all, this was really useful and I've changed the prototype from it. A few things, then a question for Kelli.

**Paid quotes are orders now.** You were right that a paid quote shouldn't still read as a quote. From the moment the client pays, it moves to the Orders tab, and the two states are named for what's true: "Paid, creating the order" while M3 is making it (usually seconds; up to 24 hours if M3 is slow), and "Paid, order not created" when M3 didn't make it, with how long it's been waiting and the deposit amount. That second one is the stuck case, so it's the most urgent thing in Needs attention. On "paid but not converted vs held": held was the stuck case of paid-but-not-converted, and the name hid that. Gone.

**Read-only once paid.** A paid quote does become an order, usually within seconds, and a converted quote is already read-only in QOM today. The prototype also locks the quote in the gap before M3 creates the order. That gap only matters when the order is stuck, and today you can still edit the quote then, with the order later built from whatever it says. So the lock is a small change we'd be asking for.

**Searching across tabs.** A converted quote is one row, on Orders, found by either number, and its quick view links back to the quote. Typing an order number on the Quotes tab tells you it's on Orders with a "Show it" link rather than switching tabs under you (Annie's ask from the Dec 1 call). New today: when you search by quote number on Orders, the row shows the quote number it matched, so you can see why it came up.

**Arrow, Avery and the item numbers are made up.** Every product, number and price in the prototype is mock data, even where the collection name is real. The real build searches QOM's product table, so it shows the real names and item numbers.

**Kelli:** two things on a paid order that M3 didn't create. Who releases it in M3? I've written "ask your CSS" into the prototype as a guess. And should the SC be the one contacting the client? The checkout page already tells the client to contact their SC if no confirmation comes in 24 hours, so the prototype tells the SC that. If someone else owns either, I'll change the wording.
