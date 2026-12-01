<script>
/* ==== v5 (Dec 1): opening a quote, slow and failed ====
   Why: opening a quote takes 5 to 15 seconds (PostHog recordings; full loads of the quote page: half over 4.1 s, 16% over 8 s), and
   Imogen (Dec 1, Slack) says that's typical: QOM loads a quote from M3 in several separate calls, and faster M3 APIs (Mashfrog)
   probably won't be prioritised. So the slow state is permanent, not a stopgap. One recording hit two 500 errors and the SC had to
   search again each time. Demo bar "Quote load": Normal (instant, as before), Slow, Slow opened from a link, Error.
   Slow, opened from the list or Home: what the list already knows (title, customer, project, status, the facts row) shows at once;
   rooms and lines arrive next (about 3.5 s); prices, stock and dates last (about 10 s), with "Still loading…" from 8 s. Which M3 call
   fills which part, and in what order, is an assumption to check with Imogen.
   Slow, opened from a link or a refresh: there's no list data, so the title and facts are a skeleton too until the header arrives.
   Error: the facts the list knew stay; the page says the quote didn't load and keeps you where you were: Try again (works the second
   time, like the list's error) or Back to Quotes & orders, which keeps your search, filters and page.
   Opening Home from the list, New quote's own "Creating the quote in M3…" and moving within the quote page don't trigger it. */
(function(){
const q=s=>document.querySelector(s);
const QD={mode:"ok",t:[],tried:false};
const ID="6000024967";
/* demo bar control, after List data */
const lab=document.createElement("label");
lab.title="v5 only: how opening a quote behaves. QOM loads a quote with several separate M3 calls, typically 5 to 15 seconds (Imogen, Dec 1). Slow: what the list knows at once, then rooms and lines, then prices, stock and dates. Opened from a link: no list data, so the header loads too (starts now if you're on the quote). Error: Try again works the second time.";
lab.innerHTML=`Quote load <select id="qldMode" autocomplete="off"><option value="ok">Normal</option><option value="slow">Slow</option><option value="link">Slow, opened from a link</option><option value="error">Error</option></select>`;
(q("#qlxData")?.closest("label")||q("#scenario")?.closest("label"))?.after(lab);

/* markup: a skeleton and a status line inside the quote pane, a header skeleton, and the error panel */
const pane=q("#quotePane"), work=q("#work"), title=q("#quoteTitle");
const W=[62,48,70,55,40,66];
const sk=document.createElement("div"); sk.className="qld-sk"; sk.setAttribute("aria-hidden","true");
sk.innerHTML=[3,2,4].map((n,r)=>`<div class="qld-room"><span class="sk" style="width:${[28,22,32][r]}%"></span></div>`
  +Array.from({length:n},(_,i)=>`<div class="qld-line"><span class="sk qld-sq"></span><span class="qld-lt"><span class="sk" style="width:${W[(i+r)%6]}%"></span><span class="sk sm" style="width:${W[(i+r+2)%6]/2}%"></span></span><span class="sk qld-amt"></span></div>`).join("")).join("");
const note=document.createElement("div"); note.className="qld-note"; note.setAttribute("role","status"); note.setAttribute("aria-live","polite");
pane.prepend(sk); pane.prepend(note);
const hsk=document.createElement("div"); hsk.className="qld-hsk"; hsk.setAttribute("aria-hidden","true");
hsk.innerHTML=`<span class="sk qld-h1"></span><span class="qld-hrow">${[18,14,16,12,14].map(w=>`<span class="sk" style="width:${w}%"></span>`).join("")}</span>`;
title?.before(hsk);
const err=document.createElement("section"); err.className="qld-err"; err.hidden=true; err.setAttribute("role","alert"); err.setAttribute("aria-labelledby","qldErrT");
work?.before(err);
const SPIN='<svg class="qld-spin" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.2-8.56"/></svg>';
const ALERT='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5h.01"/></svg>';
const say=t=>{ note.innerHTML=t?`${SPIN}<span>${t}</span>`:""; };

const B=document.body.classList;
function setInert(on){ ["#work","#pbar"].forEach(s=>{ const e=q(s); if(e) e.inert=on; }); }
function clear(){ QD.t.forEach(clearTimeout); QD.t=[]; B.remove("qld","qld-lines","qld-nohead","qld-slow","qld-failed"); say(""); err.hidden=true; q(".main")?.removeAttribute("aria-busy"); setInert(false); }
function start(kind){ clear(); const fail=kind==="error"&&!QD.tried, fast=kind==="retry";
  B.add("qld"); if(kind==="link") B.add("qld-nohead"); q(".main")?.setAttribute("aria-busy","true"); setInert(true);
  say(`Loading quote ${ID}…`); const at=(ms,fn)=>QD.t.push(setTimeout(fn,ms));
  if(kind==="link") at(1500,()=>{ B.remove("qld-nohead"); }); /* the header is the first call back */
  if(fail){ at(2500,()=>{ B.add("qld-failed"); B.remove("qld-nohead"); say("");
      err.innerHTML=`<span class="qld-erri">${ALERT}</span><h2 id="qldErrT">Quote ${ID} didn’t load</h2><p>QOM didn’t answer. Your search and filters on Quotes &amp; orders are kept.</p>
        <div class="qld-errb"><button type="button" class="btn" data-qld="retry">Try again</button><button type="button" class="btn ghost" data-qld="back">Back to Quotes &amp; orders</button></div>`;
      err.hidden=false; q(".main")?.removeAttribute("aria-busy"); err.querySelector("button").focus(); }); return; }
  at(fast?900:3500,()=>{ B.add("qld-lines"); say("Loading prices, stock and delivery dates…"); });
  if(!fast) at(8000,()=>{ B.add("qld-slow"); say("Still loading prices, stock and dates. QOM is slow right now; you can keep this page open."); });
  at(fast?1800:10000,()=>{ clear(); }); }
err.addEventListener("click",ev=>{ const b=ev.target.closest("[data-qld]"); if(!b) return;
  if(b.dataset.qld==="retry"){ QD.tried=true; start("retry"); } else { clear(); setPage("quotes"); } });

/* opening a quote from the list or Home (row, Quick view, recent quotes, Needs your attention, the top bar's Recent, ⌘K, notifications).
   Checked a tick later: Home opens itself by passing through the quote page */
const oSet=setPage; setPage=function(p){ const from=B.contains("page-quotes")?"list":B.contains("page-home")?"home":B.contains("page-create")?"create":"quote";
  const r=oSet.apply(this,arguments);
  if(p==="quotes") clear();
  else if(QD.mode!=="ok"&&(from==="list"||from==="home")) setTimeout(()=>{ if(!B.contains("page-quotes")&&!B.contains("page-home")&&!B.contains("page-create")){ QD.tried=false; start(QD.mode==="link"?"slow":QD.mode); } },0);
  return r; };
q("#qldMode").addEventListener("change",e=>{ QD.mode=e.target.value; clear();
  /* "opened from a link" is a refresh of the quote page, so it starts straight away there */
  if(QD.mode==="link"&&!B.contains("page-quotes")&&!B.contains("page-home")&&!B.contains("page-create")){ QD.tried=false; start("link"); } });
})();
</script>
