<script>
/* Getting between Quotes & orders and a quote (Sam, Dec 4: "kind of hard to get to and from Quotes & orders to the edit quote and back").
   Not a top-bar item: the global nav is for sections, not records. Instead, what list-and-record apps (Gmail, Linear, Jira, GitHub) do:
   1. Browser Back and Forward move between the list, a quote and an order. Every page change pushes a history entry (same address,
      so a refresh behaves as before); popstate puts the page back. New quote's form isn't a stop of its own: Back from it is the list.
   2. Back on the list, the quote or order you came from is marked "Last opened" (the hover colour, the pale navy wash; Sam, Dec 9) and scrolled into view, with focus
      on its number, so Enter opens it again.
   3. In Quick view, Enter opens the quote (or order): the filled button in its foot.
   4. The quote page's small "‹ Quotes & orders" link is a breadcrumb at body size: Quotes & orders › Quote 6000024967.
   Last in mkv5.py, so it sees every other layer's page changes. */
(()=>{
const B=document.body, q=s=>document.querySelector(s);
let lastOrd="", last="", restoring=false, ready=false, opened=null, prev="";

/* ---------- where we are ---------- */
const cur=()=>B.classList.contains("page-order")?{p:"order",ord:lastOrd}
  :B.classList.contains("page-create")?{p:"create"}
  :B.classList.contains("page-home")?{p:"home"}
  :B.classList.contains("page-quotes")?Object.assign({p:"quotes"},window.qlxWhere?.()||{}):{p:"quote"};
const key=s=>s.p+(s.ord?":"+s.ord:"")+(s.proj?":"+s.proj:""); /* a page, an order or a project is a stop; a tab or view change on the list isn't */
/* The address says where you are (Sam, Dec 9), so a refresh lands on the same page with the same thing open: ?page=quote, ?page=home,
   ?page=new (the form, empty, on step 1), ?page=quotes&tab=quotes|orders|projects|archived, ?page=project&project=<name>&tab=…[&from=projects|orders],
   ?page=order&order=<number>. The start-up at the end of quotes-list.js reads it. Every other parameter (scenario, view, nav, v1) and the hash stay */
const addr=s=>{ try{ const u=new URL(location.href), P=u.searchParams; ["page","tab","project","from","order"].forEach(k=>P.delete(k));
  P.set("page",s.p==="create"?"new":s.p==="quotes"&&s.proj?"project":s.p);
  if(s.p==="order"&&s.ord) P.set("order",s.ord);
  if(s.p==="quotes"){ if(s.proj){ P.set("project",s.proj); if(s.from) P.set("from",s.from); } if(s.tab) P.set("tab",s.tab); }
  return u.href; }catch(e){ return location.href; } };
const qid=()=>((q("#quoteTitle")?.textContent||"").match(/\d{8,}/)||["6000024967"])[0];
if(window.qomOpenOrder){ const o=window.qomOpenOrder; window.qomOpenOrder=function(ord){ lastOrd=String(ord); return o.apply(this,arguments); }; }

/* v2 resets the history state when it writes ?scenario= into the address; keep ours on the entry */
const rs=history.replaceState.bind(history);
history.replaceState=function(s,t,u){ const n=history.state&&history.state.qomNav; return rs(n&&!(s&&s.qomNav)?Object.assign({},s||{},{qomNav:n}):s,t,u); };

/* ---------- 1. Back and Forward ---------- */
let lastFull="";
function changed(){ if(!ready) return; const s=cur(), k=key(s), full=JSON.stringify(s); if(k===last&&full===lastFull) return;
  const from=last, same=k===last; last=k; lastFull=full;
  if(s.p==="quote") opened={kind:"quote",id:qid()}; else if(s.p==="order") opened={kind:"order",ord:s.ord};
  if(s.p==="quotes"&&/^(quote|order)/.test(from)) setTimeout(()=>mark(true),60);
  if(restoring) return;
  if(same||s.p==="create"||from.startsWith("create")){ try{ rs({qomNav:s},"",addr(s)); }catch(e){} return; } /* a tab or view change on the list only updates the address; the form replaces, so Back skips it */
  try{ history.pushState({qomNav:s},"",addr(s)); }catch(e){} }
let tm=0; new MutationObserver(()=>{ clearTimeout(tm); tm=setTimeout(changed,0); }).observe(B,{attributes:true,attributeFilter:["class"]});

addEventListener("popstate",ev=>{ const s=ev.state&&ev.state.qomNav; if(!s) return;
  /* leaving a quote with unsaved changes asks first (QOM-3563): put the quote's entry back after the one Back or Forward went to,
     so the page doesn't move; once the SC saves or discards, history.back() lands on that entry and comes here again */
  const G=window.qomLeaveGuard;
  if(G&&s.p!=="quote"&&cur().p==="quote"&&G.needed()){ const here=cur(); try{ history.pushState({qomNav:here},"",addr(here)); }catch(e){} G.ask(()=>history.back()); return; }
  if(q(".qlxqv:not([hidden])")) q(".qlxqv [data-qvclose]")?.click();
  restoring=true;
  if(s.p==="quote"){ if(window.qlxOpenQuote) window.qlxOpenQuote(qid()); else setPage("quote"); }
  else if(s.p==="home"&&window.qomOpenHome) window.qomOpenHome();
  else if(s.p==="order"&&s.ord&&window.qomOpenOrder){ setPage("quotes"); window.qomOpenOrder(s.ord); }
  else if(s.p==="create"&&window.qomOpenCreate){ setPage("quotes"); window.qomOpenCreate(); }
  else { setPage("quotes"); window.qlxGoto?.(s); } /* the tab, the Lost and archived view or the project the entry had */
  setTimeout(()=>{ changed(); restoring=false; },20); });

/* start once every layer's start-up has settled (the list opens itself after a tick, Home after 200ms); the address then says where you are */
addEventListener("load",()=>setTimeout(()=>{ const s=cur(); last=key(s); lastFull=JSON.stringify(s); if(s.p==="quote") opened={kind:"quote",id:qid()};
  try{ rs(Object.assign({},history.state||{},{qomNav:s}),"",addr(s)); }catch(e){} ready=true; },400));

/* ---------- 2. the quote or order you came from ---------- */
function rowOf(){ if(!opened) return null;
  const a=opened.kind==="quote"?q(`#quotesPage a[data-qlxopen="${opened.id}"]`):q(`#quotesPage a[data-qlxopen="o${opened.ord}"]`);
  return a&&a.closest("tr[data-qlxrow]"); }
function mark(arrive){ document.querySelectorAll("#quotesPage tr.qlxlast").forEach(t=>{ t.classList.remove("qlxlast"); t.querySelector(".qlxlastn")?.remove(); });
  const tr=rowOf(); if(!tr) return; tr.classList.add("qlxlast");
  const p2=tr.querySelector("td .p2"); if(p2&&!p2.querySelector(".qlxlastn")) p2.insertAdjacentHTML("beforeend",`<span class="qlxlastn"> · Last opened</span>`);
  if(!arrive) return;
  const r=tr.getBoundingClientRect(), top=(q("#tnBar")?.getBoundingClientRect().bottom||0)+48;
  if(r.top<top||r.bottom>innerHeight-24) tr.scrollIntoView({block:"center"});
  tr.querySelector("a[data-qlxopen]")?.focus({preventScroll:true}); }
/* the list draws itself again on every search, filter, sort and page: put the mark back */
let mt=0; const qp=q("#quotesPage"); if(qp) new MutationObserver(()=>{ clearTimeout(mt); mt=setTimeout(()=>{ if(B.classList.contains("page-quotes")&&opened){ const tr=rowOf(); if(!tr||!tr.classList.contains("qlxlast")) mark(false); }
  if(B.classList.contains("page-quotes")) changed(); /* a tab, the Lost and archived view or a project changed without a page change: the address follows */ },30); }).observe(qp,{childList:true,subtree:true});

/* ---------- 3. Enter in Quick view opens it ---------- */
document.addEventListener("keydown",ev=>{ if(ev.key!=="Enter"||ev.defaultPrevented||ev.metaKey||ev.ctrlKey||ev.altKey) return;
  const p=ev.target.closest&&ev.target.closest(".qlxqv"); if(!p||ev.target.closest("button,a,input,select,textarea,[role=combobox],[role=listbox],.qlxdlg")) return;
  const b=p.querySelector(".qvfoot .btn:not(.ghost)"); if(!b) return; ev.preventDefault(); b.click(); });
const qvEl=q(".qlxqv"); if(qvEl) new MutationObserver(()=>{ const b=qvEl.querySelector(".qvfoot .btn:not(.ghost)"); if(b&&!b.hasAttribute("aria-keyshortcuts")){ b.setAttribute("aria-keyshortcuts","Enter"); b.title=b.textContent.trim()+" (Enter)"; } }).observe(qvEl,{childList:true,subtree:true});

/* ---------- 4. breadcrumb ---------- */
const t=q("#quoteTitle"); if(t){ const nav=document.createElement("nav"); nav.className="qcrumbs"; nav.setAttribute("aria-label","Breadcrumb");
  const draw=()=>{ nav.innerHTML=`<ol><li><a href="#" data-nav="quotes">${(window.qlxNavName?.("quotes")||"Quotes & orders").replace("&","&amp;")}</a></li><li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg><span aria-current="page">Quote ${qid()}</span></li></ol>`; };
  draw(); (q(".qback")||t).before(nav);
  new MutationObserver(()=>{ if(!nav.textContent.includes(qid())) draw(); }).observe(t,{childList:true,characterData:true,subtree:true}); }
})();
</script>
