<script>
/* ==== v5 (Nov 23): the Quote Page Proposal and global search, layered on v4 ====
   Built by design-explorations/v5-build/mkv5.py from v4; v4 itself is built from v2. Nothing here changes v2 or v4.
   It reuses v2's own functions (setPTab, PT_FORMS, openSend, sendAction, pdfHtml, QL, ...) and wraps a few of them. */
(function(){
const P={on:true,fold:false,assoc:false};
try{ P.on=localStorage.getItem("qom-v5-proposal")!=="off"; }catch(e){}
const q=s=>document.querySelector(s);
const IC={
  warn:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/></svg>', /* Lucide clock */
  search:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  rooms:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/><path d="M14 4h7M14 9h7M14 15h7M14 20h7"/></svg>',
  form:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5" stroke-linecap="round"/></svg>',
  doc:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 2.5h8l4 4v15H6z"/><path d="M14 2.5v4h4"/></svg>',
  x:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  user:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  folder:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z"/></svg>',
  quote:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M6 2.5h8l4 4v15H6z"/><path d="M9 11h6M9 15h6" stroke-linecap="round"/></svg>',
  order:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/></svg>',
  lock:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="margin-right:12px;align-self:center;opacity:.55"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
};
const e_=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const title=s=>String(s).toLowerCase().replace(/(^|[\s&-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const fmtDate=t=>{ if(!t) return "—"; const d=pDate(t); return isNaN(d)?t:d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}); };

/* ---------- header: title row with Preview PDF and •••, then the key facts ---------- */
const h1=q("#quoteTitle"), tabs=q(".main > .tabs"), more=q("#qMoreBtn");
const tr=document.createElement("div"); tr.className="ptitle"; h1.before(tr); tr.append(h1);
const acts=document.createElement("div"); acts.className="pacts"; acts.innerHTML=`<button type="button" class="btn ghost" id="pPdfBtn">${IC.doc}Preview PDF</button>`; tr.append(acts);
const ptype=document.createElement("span"); ptype.className="ptype"; h1.after(ptype);
const facts=document.createElement("div"); facts.className="pfacts"; facts.setAttribute("aria-label","Key facts about this quote"); q(".main > p.sub").after(facts);
/* trimmed (Sam, Nov 23): only what tells the SC which quote this is. Order type is a tag by the title; expiry shows only when it needs action
   (7 days or less, or past); requested delivery and status stay in Details, where the late-date alerts and Things to fix already point */
function renderFacts(){
  if(!TF) return;
  const exp=pDate(QI.expires), days=Math.round((exp-new Date(new Date().toDateString()))/864e5);
  const cust=(TF.cust||"").split(" - ").pop();
  const f=(k,l,v)=>`<button type="button" data-pgo="${k}" title="${l} · edit in Details" aria-label="${l}: ${e_(v)}"><b>${e_(v)}</b></button>`;
  const ex=days>7?"":`<button type="button" class="pexp${days<0?" past":""}" data-pgo="exp" title="Expiration date · ${fmtDate(QI.expires)}">${IC.warn||""}${days>1?"Expires in "+days+" days":days===1?"Expires tomorrow":days===0?"Expires today":"Expired "+fmtDate(QI.expires)}</button>`;
  facts.innerHTML=f("cust","Customer",title(cust)+" ("+(TF.wh||"USC")+")")+(TF.proj||TF.desc?`<span class="psep" aria-hidden="true">·</span>`+(TF.proj?f("proj","Project",TF.proj):f("desc","Project name",TF.desc)):"")+ex;
  const ot=S.view==="commercial"?"Commercial":S.view==="residential"?"Residential":(TF.otype||""); ptype.textContent=ot; ptype.hidden=!ot; /* follows the View switch, like the expiry */
}

/* ---------- the tool column: Search and Details ---------- */
const tools=document.createElement("nav"); tools.className="ptools"; tools.setAttribute("aria-label","Quote tools");
/* Text-only tool tabs, a scenario to test (Sam, Dec 9; an SC's written feedback asked for vertical tabs without icons, "like Outlook").
   "Tool tabs · text only" in the Scenario menu (?scenario=texttabs) sets body.pt-text: the same three tools as a label-only vertical tab
   list, the current one marked by a bar on its left edge. Not integrated: it's a scenario rather than a switch so it can be compared with the
   icon strip in an SC session first; if it wins, it becomes the default and gets a Design Audit entry (vertical tabs). proposal.css */
(function(){ const sel=q("#scenario"); if(!sel) return;
  /* a second one, "Tool tabs · horizontal" (?scenario=toptabs; Sam, Dec 9): the same three as a line-tab row across the top of the left pane
     only, on the quote's Find box's line, the hide-panel button at the row's end; folded, the row shrinks to that button */
  const TT={texttabs:"pt-text",toptabs:"pt-top"}, after=sel.querySelector('option[value="tabdot"]')||sel.lastElementChild;
  /* the horizontal tabs are the default since Sam, Dec 9 ("roll it up into the default"); ?scenario=toptabs still opens it */
  [["texttabs","Tool tabs · text only (no icons)"]].forEach(([v,t])=>{ const o=document.createElement("option"); o.value=v; o.textContent=t; after.after(o); });
  /* the smaller header piloted with the horizontal tabs (Sam, Dec 9; the first SC batch: "remove the huge Edit Quote header", see more
     than two items): "Quote 6000024967" at 24/32 in place of "Edit Quote: …" at 30/36 (the breadcrumb already says Quote, and "Edit" is wrong
     on a read-only quote), and the facts row moves up onto the title line, before Preview PDF and the ••• menu, wrapping under the title
     where it doesn't fit. Moved back when the scenario changes */
  const fit=()=>{ const on=document.body.classList.contains("pt-top"), h1=q("#quoteTitle"), tn=h1&&[...h1.childNodes].find(n=>n.nodeType===3&&/\S/.test(n.nodeValue));
    /* The quote's name as the title (Sam, Dec 9: the breadcrumb already says "Quote 6000024967", and SCs know quotes by name, not number):
       the description, else the M3 project's name, else "Quote <number>". The number moves into the facts row with a copy button, and is
       kept in the heading for screen readers (and for wayback.js's qid(), which reads the digits from the title). */
    let no="", nm="";
    if(tn){ if(tn._o==null) tn._o=tn.nodeValue; no=(tn._o.match(/\d{8,}/)||[""])[0];
      nm=(typeof TF!=="undefined"&&TF&&((TF.desc||"").trim()||(TF.proj||"").split(" · ")[0].trim()))||"";
      tn.nodeValue=on?(nm?nm:"Quote "+no+" "):tn._o;
      let sr=h1.querySelector(".pqsr"); if(on&&nm&&no){ if(!sr){ sr=document.createElement("span"); sr.className="sr pqsr"; tn.after(sr); } sr.textContent=`, quote ${no} `; } else sr?.remove(); }
    const f=q(".pfacts"), t=q(".ptitle"); if(!f||!t) return;
    /* the facts line under a name title (Sam, Dec 9): who it's for, who specified it, where it stands. The number isn't repeated here: the
       breadcrumb shows it, with the copy button. Customer, specifier and status each open their field in Details. */
    f.querySelectorAll(".pqno").forEach(x=>{ const sep=x.nextElementSibling; if(sep?.classList.contains("psep")) sep.remove(); x.remove(); });
    if(on&&typeof TF!=="undefined"&&TF){
      f.querySelectorAll('[data-pgo="proj"],[data-pgo="desc"]').forEach(b=>{ if(nm&&b.textContent.trim()===nm){ const sep=b.previousElementSibling; if(sep?.classList.contains("psep")) sep.remove(); b.remove(); } });
      const cust=f.querySelector('[data-pgo="cust"]'), SEP='<span class="psep" aria-hidden="true">·</span>';
      if(cust&&!f.querySelector(".pspec,.pstat")){
        const sp=(TF.spec||"").split(" · "), firm=(sp[1]||sp[0]||"").trim(), who=sp[1]?sp[0].trim():"";
        const st=(TF.status||"").replace(/\s*\(.*\)\s*$/,"").trim(), pct=((TF.status||"").match(/\((.*)\)/)||["",""])[1];
        const PD={Predictable:"predictable",Feasible:"feasible",Possible:"possible",Lead:"lead","On Hold":"on-hold",Duplicate:"duplicate"};
        let h="";
        h+=firm?SEP+`<button type="button" class="pspec" data-pgo="spec" title="Specifier${who?": "+e_(who)+", "+e_(firm):""} · edit in Details" aria-label="Specifier: ${e_(firm)}"><b>${e_(firm)}</b></button>`
               :SEP+`<button type="button" class="pspec none" data-pgo="spec" title="Primary Specifier Contact · add it in Details">No specifier yet</button>`;
        if(st) h+=SEP+`<button type="button" class="pstat" data-pgo="status" title="Pipeline status${pct?" · "+e_(pct):""} · edit in Details" aria-label="Pipeline status: ${e_(st)}"><span class="pdot" style="background:var(--pipe-${PD[st]||"lost"})" aria-hidden="true"></span><b>${e_(st)}</b></button>`;
        cust.insertAdjacentHTML("afterend",h); } }
    /* the expiry pill is the Refresh action (Sam, Dec 9): it opened the read-only Expiration Date in Details, when what an expired or
       expiring quote needs is Refresh Quote (changes to an expired quote don't save). Shown within 14 days, the list's threshold. */
    if(on&&typeof TF!=="undefined"&&TF){ f.querySelectorAll(".pexp:not(.pref)").forEach(x=>x.remove()); /* not .pref, or the observer loops */
      const ed=pDate(QI.expires), d=Math.round((ed-new Date(new Date().toDateString()))/864e5);
      if(d<=14&&!f.querySelector(".pref")){ const lab=d<0?"Expired "+fmtDate(QI.expires).replace(/, \d{4}$/,""):d===0?"Expires today":d===1?"Expires tomorrow":"Expires in "+d+" days";
        f.insertAdjacentHTML("beforeend",`<button type="button" class="pexp pref${d<0?" past":""}" data-qref title="${d<0?"Expired":"Expires"} ${fmtDate(QI.expires)}. Refresh Quote moves the expiry to ${S.view==="commercial"?"18 months":"30 days"} from today.">${IC.warn||""}${lab}<span class="prefsep" aria-hidden="true">·</span><span class="prefgo">Refresh</span></button>`); } }
    /* Residential / Commercial only when it tells you something (Sam, Dec 9): a residential SC never sees a commercial quote, so the
       tag said nothing on every quote they opened (the list's rule: Resi. / Com. only when a view mixes both). A commercial SC keeps it. */
    if(!on) f.querySelectorAll(".pspec,.pstat").forEach(x=>{ const sep=x.previousElementSibling; if(sep?.classList.contains("psep")) sep.remove(); x.remove(); });
    const ty=q(".ptitle .ptype"); if(ty){ const role=q("#qlxRole")?.value||"resi"; ty.classList.toggle("pthide",on&&role!=="com"&&S.view!=="commercial"); }
    /* the copy button sits after the breadcrumb's number */
    const cr=q(".qcrumbs [aria-current='page']"), cb=document.querySelector(".qcrumbs .pqcopy");
    if(on&&cr&&no&&!cb) cr.insertAdjacentHTML("afterend",`<button type="button" class="pqcopy" data-pqcopy="${no}" aria-label="Copy quote number ${no}" title="Copy quote number"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg></button>`);
    else if(!on) cb?.remove();
    /* "infor" is production's link to the quote in M3 (sp-fe getM3Link: Infor's portal, OIS100), not a badge: in this scenario it's
       "Open in M3" at the top of the ••• menu instead */
    const mm=q("#qMoreMenu"), mi=mm&&mm.querySelector("[data-m3open]");
    if(on&&mm&&!mi) mm.insertAdjacentHTML("afterbegin",`<button type="button" role="menuitem" class="qm-item" data-m3open="${no}" tabindex="-1"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg><span>Open in M3</span></button>`);
    else if(!on) mi?.remove();
    if(on&&f.parentElement!==t){ f._next=f.nextSibling; t.insertBefore(f,t.querySelector(".pacts")); } else if(!on&&f.parentElement===t){ t.after(f); } };
  { const pf=q(".pfacts"); if(pf) new MutationObserver(()=>{ if(document.body.classList.contains("pt-top")) fit(); }).observe(pf,{childList:true}); }
  /* Refresh Quote, as production does it (sp-fe dev, Dec 9; QOM-1903, QOM-2257, QOM-2222): the ••• menu's Refresh Quote, or the expiry
     pill, asks first in production's dialog with production's words (commercial has its own: manual sell prices are kept, expiry 18 months
     from today), then runs in the background ("Refreshing quote", about 2.5 s here; production waits for M3 over a WebSocket) and ends with
     "Quote refreshed": current prices, planning dates, a new expiry and freight. It works on an expired quote: QOM-2257 removed the expiry
     gate. Mocked: the expiry moves to 30 days from today (18 months on Commercial), freight counts as calculated when there's a delivery
     address, and prices don't move. Production's code comment says a commercial refresh extends by 180 days while its dialog says 18 months;
     the backend (sp-ux-service) decides, unchecked. The footer scenarios (Footer 1 to 7) keep their quote unexpired, since they're about
     saving and freight. Until another scenario is picked. */
  const isFootScen=()=>/^s-/.test(sel.value);
  { const g=Object.getOwnPropertyDescriptor(QI,"expires")?.get; if(g) Object.defineProperty(QI,"expires",{configurable:true,get(){
    if(window.qomRefreshed) return window.qomRefreshed;
    if(isFootScen()){ const d=new Date(new Date().toDateString()); d.setDate(d.getDate()+30); return d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}); }
    return g.call(QI); }}); }
  let refreshing=false;
  const RQ_RES="Refreshing Quote will apply current pricing to all lines in your quote, extend the expiration date, and refresh planning dates to reflect current M3 values.";
  const RQ_COM="Refreshing this quote will update list prices for all lines. Your manually entered sell prices \u2014 and their margin \u2014 will be preserved. Default margin (based on the new list price) may change. The quote expiration date will be set to 18 months from today.";
  const refreshDo=()=>{ const d=new Date(new Date().toDateString()); if(S.view==="commercial") d.setMonth(d.getMonth()+18); else d.setDate(d.getDate()+30);
    window.qomRefreshed=d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
    if(typeof SEND!=="undefined"&&SEND.addr&&SEND.freight!=="run"){ SEND.freight="done"; if(typeof nowTime==="function") SEND.freightAt=nowTime(); }
    refreshing=false; q(".pfacts .pref")?.remove(); if(typeof renderFacts==="function") renderFacts(); fit(); if(typeof renderQuote==="function") renderQuote(); if(typeof renderSend==="function") renderSend();
    if(typeof barToast==="function") barToast("Quote refreshed",`Prices, dates, expiration and freight are up to date. It now expires ${window.qomRefreshed}.`); };
  const refreshAsk=opener=>{ if(refreshing){ if(typeof barToast==="function") barToast("Refreshing quote","This may take a moment."); return; }
    const d=document.createElement("div"); d.className="dlgwrap rqwrap";
    d.innerHTML=`<div class="dlg rqdlg" role="dialog" aria-modal="true" aria-labelledby="rqT" aria-describedby="rqD"><h2 id="rqT" tabindex="-1">Refresh Quote</h2><p id="rqD" class="dlgwhat">${S.view==="commercial"?RQ_COM:RQ_RES}</p><div class="dlgbtns"><button type="button" class="btn ghost" data-rq="cancel">Cancel</button><button type="button" class="btn" data-rq="go">Refresh quote</button></div></div>`;
    document.body.append(d); d.querySelector('[data-rq="go"]').focus();
    const close=()=>{ d.remove(); (opener&&document.contains(opener)?opener:q(".pfacts [data-pgo='cust']"))?.focus(); };
    d.addEventListener("keydown",ev=>{ if(ev.key==="Escape"){ ev.stopPropagation(); close(); } });
    d.addEventListener("click",ev=>{ const b=ev.target.closest("[data-rq]"); if(!b){ if(ev.target===d) close(); return; }
      if(b.dataset.rq==="cancel"){ close(); return; }
      close(); refreshing=true; const pl=q(".pfacts .pref .prefgo"); if(pl) pl.textContent="Refreshing\u2026";
      if(typeof barToast==="function") barToast("Refreshing quote","This may take a moment.");
      setTimeout(refreshDo,2500); }); };
  window.qomRefreshAsk=refreshAsk;
  document.addEventListener("click",ev=>{
    const r=ev.target.closest("[data-qref]"), mi=ev.target.closest('#qMoreMenu [data-qmore="refresh"]'); if(!r&&!mi) return;
    ev.stopPropagation(); ev.preventDefault(); if(mi&&typeof qMore==="function") qMore(false); refreshAsk(r||q(".pacts .qmorebtn, #qMoreBtn")); },true);
  q("#qlxRole")?.addEventListener("change",()=>setTimeout(fit,0));
  document.addEventListener("change",ev=>{ if(ev.target.id==="qlxRole") setTimeout(fit,0); });
  document.addEventListener("click",ev=>{ const m=ev.target.closest("[data-m3open]"); if(!m) return; ev.stopPropagation(); if(typeof qMore==="function") qMore(false); if(typeof barToast==="function") barToast("Opens in M3",`Quote ${m.dataset.m3open} in Infor's M3 portal (OIS100), in a new tab. Not linked in the prototype.`); },true);
  document.addEventListener("click",ev=>{ const c=ev.target.closest("[data-pqcopy]"); if(!c) return; const n=c.dataset.pqcopy; try{ navigator.clipboard?.writeText(n).catch(()=>{}); }catch(e){} if(typeof barToast==="function") barToast("Copied quote number",n); });
  let prevTT=null;
  const sync=()=>{ const txt=sel.value==="texttabs"; document.body.classList.toggle("pt-text",txt); document.body.classList.toggle("pt-top",!txt&&P.on); /* only with the proposal layout on */ fit(); const now=txt?"pt-text":"pt-top"; if(prevTT!==null&&now!==prevTT&&typeof renderQuote==="function"){ if(now!=="pt-top"&&S.ptab===6) setPTab(4); renderQuote(); } prevTT=now; };
  /* picked from Quotes & orders, Home, an order or New quote, the scenario opens the quote page, since that's where the tools are (Sam, Dec 9: "I don't see it") */
  sel.addEventListener("change",()=>{ window.qomRefreshed=null; refreshing=false; sync(); if(TT[sel.value]&&["page-quotes","page-home","page-create"].some(c=>document.body.classList.contains(c))&&typeof setPage==="function") setPage("quote"); });
  q("#view")?.addEventListener("change",()=>setTimeout(sync,0)); q("#propOn")?.addEventListener("change",()=>setTimeout(sync,0)); /* setView resets the scenario without a change event */
  /* the address as opened, not location: v2 rewrites ?scenario= on a setTimeout(0) that fires before this layer runs (the parser yields between scripts) */
  try{ const u0=performance.getEntriesByType("navigation")[0]?.name||location.href; const w=new URL(u0).searchParams.get("scenario"); if(w==="texttabs"&&sel.value!==w){ sel.value=w; sel.dispatchEvent(new Event("change",{bubbles:true})); } }catch(e){}
  sync(); setTimeout(fit,0); addEventListener("DOMContentLoaded",()=>setTimeout(fit,0)); addEventListener("load",fit); /* the breadcrumb is drawn by wayback.js, a later layer */ })();
/* Products, Details, then Rooms (Sam, Dec 3; Rooms was second) */
tools.innerHTML=`<a href="#" class="ptab ptool" data-ptab="4">${IC.search}<span>Products</span></a><a href="#" class="ptab ptool" data-ptab="5" aria-describedby="pDotLbl">${IC.form}<span>Details</span><span class="pdot" id="pDot" hidden></span><span class="sr" id="pDotLbl"></span></a><a href="#" class="ptab ptool" data-ptab="6">${IC.rooms}<span>Rooms</span></a>`;
q("#work").prepend(tools);
/* hide or show the panel (Sam, Nov 25): Lucide's panel-left-close / panel-left-open as a button under the tools. It stays in the same
   place whether the panel is open or folded. Clicking the open tool still folds it too (VS Code's pattern), as a shortcut */
const PANEL_IC=open=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="${open?"m16 15-3-3 3-3":"m14 9 3 3-3 3"}"/></svg>`;
const ftab=document.createElement("button"); ftab.type="button"; ftab.className="ptfold"; ftab.id="ptFold";
tools.append(ftab);
ftab.addEventListener("click",ev=>{ ev.preventDefault(); ev.stopPropagation(); P.fold=!P.fold; applyFold(); if(!P.fold&&S.ptab===4) q("#q")?.focus(); });
function syncFtab(){ const l=P.fold?"Show panel":"Hide panel"; ftab.innerHTML=PANEL_IC(!P.fold); ftab.setAttribute("aria-expanded",String(!P.fold)); ftab.setAttribute("aria-label",l); ftab.title=l; }

/* Details: every field from the four tabs, grouped by job. Each field's markup comes from v2's own forms, so it stays in step with them */
const SECS=[["cust","Customer",["cust","aspec"]],["bill","Bill to",["payer","billto","po"]],["ship","Ship to",["addr","shipto","svc","acc"]],
  ["quote","Quote",["desc","proj","otype","osub","status","rdd","conv","exp"]],["team","Team",["sc","scadd","resp","cost"]]];
const ORIG={0:PT_FORMS[0],1:PT_FORMS[1],2:PT_FORMS[2],3:PT_FORMS[3]};
function fieldMap(){ const m={}, tmp=document.createElement("div");
  [0,1,2,3].forEach(i=>{ tmp.innerHTML=ORIG[i](); [...tmp.children].forEach(el=>{ const f=el.querySelector('[id^="pf-"]'); const k=f?f.id.slice(3):el.classList.contains("pf-addwrap")?"scadd":null; if(k&&!m[k]) m[k]=el.outerHTML; }); });
  return m; }
const secOf=k=>(SECS.find(s=>s[2].includes(k))||[])[0];
/* Project isn't a send rule (Sam, Dec 9, from QOM-3626): production's check (checkConditionSend) never required it and the field says
   Optional, so a Commercial quote with no project can be sent; v2's REQ_FIELDS had it as required on Commercial */
{ const i=REQ_FIELDS.findIndex(x=>x[0]==="proj"); if(i>=0) REQ_FIELDS.splice(i,1); }
function missingKeys(){ return [...(SEND.addr?[]:["addr"]),...reqMissing().map(x=>x[0])]; }
PT_FORMS[5]=()=>{ const m=fieldMap(), miss=new Set(missingKeys().map(secOf));
  const nav=`<div class="pf wide dnav" role="navigation" aria-label="Details sections"><span class="dseg">${SECS.map(([id,t],i)=>`<button type="button" data-dsec="${id}"${i?"":' aria-current="true"'}>${t}${miss.has(id)?'<span class="sdot" aria-label="needs a field before sending"></span>':""}</button>`).join("")}</span></div>`;
  return (nav+SECS.map(([id,t,keys])=>`<div class="pf wide dsech" id="dsec-${id}"><h3>${t}</h3></div>`+keys.map(k=>m[k]||"").join("")
    +(id==="cust"?(P.assoc||["p2","p3","p4","p5","p6"].some(k=>TF&&TF[k])?["p2","p3","p4","p5","p6"].map(k=>m[k]||"").join(""):`<div class="pf wide"><button type="button" class="dmore" data-dassoc>+ Add associated party</button></div>`):"")).join("")+`<div class="pf wide dspacer" aria-hidden="true"></div>`).replace(/Associated Party ([2-6])/g,(m,n)=>TF&&TF.roles&&TF.roles["p"+n]||m).replace('id="pf-po" data-tf="po"','id="pf-po" data-tf="po" maxlength="20"').replace(/(id="pf-exp" value=")[^"]*/,(m,a)=>TF?.fromNew&&TF.expNew?a+TF.expNew:m).replace('<div class="pf pf-addwrap">',(TF?.sc2?pf("sc2","Sales Consultant 2","clook",{ph:"Choose a Sales Consultant"}):"")+(TF?.sc3?pf("sc3","Sales Consultant 3","clook",{ph:"Choose a Sales Consultant"}):"")+'<div class="pf pf-addwrap">'); };
PT_NAMES[5]="Quote details";
/* Details matches production's fields 1:1 (Sam, Dec 9, after a check of sp-fe's four tabs: essential-quote, quote-header-information,
   quote-procesing-information, quote-associations). Added or changed here, on top of the fields built from v2's forms:
   - Customer, Order Type and Order Subtype are read-only: production locks them once the quote exists (enableSpecifier).
   - Est. Conv. Date after the Requested Delivery Date shows production's error under it.
   - Add sales consultant adds a Sales Consultant 2, then 3 (production allows three), each with a delete button; the button goes at three.
   - Project Element on Commercial quotes, after Project: production's eight values (quote-header-information.ts projectElements),
     disabled until a Project is picked, and production's error when a Project is picked without one. Production shows it behind the
     projects flag; whether SCs see it today is for Pauline.
   - "Send email updates" on each association once it has a contact, unticked by default (sendEmail1..8 default false).
   Not modelled: Delivery Address disabled for the pickup service levels (production does this on showroom orders only, which the
   prototype doesn't have); production's archived-quote lock of every field. */
const DORIG5=PT_FORMS[5], ELEMS=["Sampling","Development","Model Room","Customer Order Activity","Bulk Orders","Part Kit","Service","Service Parts"];
const dDate=v=>{ const m=String(v||"").match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m?new Date(+m[3],m[1]-1,+m[2]):null; };
const DEL_IC='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>';
PT_FORMS[5]=()=>{ const t=document.createElement("template"); t.innerHTML=DORIG5(); const c=t.content, box=k=>c.querySelector("#pf-"+k)?.closest(".pf");
  const put=(el,html,where="afterend")=>el&&el.insertAdjacentHTML(where,html);
  /* locked once the quote exists */
  [["cust","Customer"],["otype","Order Type"],["osub","Order Subtype"]].forEach(([k,l])=>{ const b=box(k); if(!b) return;
    put(b,pf(k,l,"ro",{req:1,after:k==="cust"?`<span class="pf-hint">Customer, Order Type and Order Subtype can't be changed once the quote is created.</span>`:""}),"beforebegin"); b.remove(); });
  /* Est. Conv. Date on or before the Requested Delivery Date */
  const rd=dDate(TF?.rdd), cd=dDate(TF?.conv); if(rd&&cd&&cd>rd) put(c.querySelector("#pf-conv")?.closest(".pf-box"),`<span class="ncerr pf-derr" role="alert">The date must be earlier than or equal to the "Requested Delivery Date".</span>`);
  /* Sales Consultant 2 and 3 */
  const add=c.querySelector(".pf-addwrap"), n=Math.max(P.scN||0,TF?.sc3?2:TF?.sc2?1:0); P.scN=n;
  if(add){ if(n>=1&&!c.querySelector("#pf-sc2")) put(add,pf("sc2","Sales Consultant 2","clook",{ph:"Choose a Sales Consultant"}),"beforebegin");
    if(n>=2&&!c.querySelector("#pf-sc3")) put(add,pf("sc3","Sales Consultant 3","clook",{ph:"Choose a Sales Consultant"}),"beforebegin");
    ["sc2","sc3"].forEach((k,i)=>{ if(i<n) put(box(k)?.querySelector(".pf-l"),`<button type="button" class="pf-del" data-scdel="${k}" aria-label="Remove Sales Consultant ${i+2}" title="Remove">${DEL_IC}</button>`,"beforeend"); });
    const btn=add.querySelector("[data-tfadd]"); if(btn&&n>=2) btn.hidden=true; }
  /* Project is optional on every quote, Commercial too (QOM-3626): v2 marked it required on Commercial */
  { const b=box("proj"); if(b&&S.view==="commercial"){ put(b,pf("proj","Project (Optional)","clook",{ph:"Choose a Project"}),"beforebegin"); b.remove(); } }
  /* Project Element, Commercial only */
  if(S.view==="commercial"){ const pj=box("proj"); if(pj){ const has=!!(TF?.proj||"").trim();
    put(pj,pf("elem","Project Element","select",{opts:ELEMS,ph:"Select a Project Element",after:!has?`<span class="pf-hint">You must select project before selecting Project Element.</span>`:!TF.elem?`<span class="ncerr pf-derr" role="alert">The project element is mandatory when you have selected a project.</span>`:""}));
    if(!has) c.querySelector("#pf-elem")?.setAttribute("disabled",""); } }
  /* Send email updates, once the association has a contact */
  ["shipto","billto","aspec","p2","p3","p4","p5","p6"].forEach(k=>{ if(!TF?.[k]) return; const l=box(k)?.querySelector(".pf-l"); if(!l||l.querySelector("[data-dmail]")) return;
    put(l,`<label class="pf-chk dmail"><input type="checkbox" data-dmail="${k}"${TF["mail_"+k]?" checked":""}>Send email updates</label>`,"beforeend"); });
  const d=document.createElement("div"); d.append(c); return d.innerHTML; };
document.addEventListener("click",ev=>{ if(!P.on||S.ptab!==5) return;
  const a=ev.target.closest('#ptForm [data-tfadd="sc"]'); if(a){ ev.stopPropagation(); P.scN=Math.min(2,(P.scN||0)+1); renderPTab(); q("#pf-sc"+(P.scN+1))?.focus(); return; }
  const x=ev.target.closest("#ptForm [data-scdel]"); if(x){ ev.stopPropagation(); if(x.dataset.scdel==="sc2"){ TF.sc2=TF.sc3||""; } TF.sc3=""; P.scN=Math.max(0,(P.scN||0)-1); S.dirty=true; renderPTab(); if(typeof renderSend==="function") renderSend(); q("#ptForm [data-tfadd]")?.focus(); } },true);
document.addEventListener("change",ev=>{ if(!P.on||S.ptab!==5) return; const t=ev.target;
  if(t.dataset?.dmail){ TF["mail_"+t.dataset.dmail]=t.checked; S.dirty=true; if(typeof renderSend==="function") renderSend(); return; }
  if(["pf-elem","pf-conv","pf-rdd"].includes(t.id)){ const id=t.id; setTimeout(()=>{ renderPTab(); q("#"+id)?.focus(); },0); } });
q("#scenario")?.addEventListener("change",()=>{ P.scN=0; });
/* Adding the homeowner later (SC call, Dec 8: she often learns who the homeowner is after the quote exists, then has to retype their
   address on Header and Shipping): in Details the Associated Party lookups list the client accounts, and Delivery Address lists the
   customer's addresses, then each person's on the quote, as production's picker does (sp-fe buildCustomerWithAllAddresses). */
const PT_ADDR0=[...PT_ADDRS];
const dAll=()=>[...NC_MADE,...NC_PARTY];
const dIdOf=v=>(String(v||"").match(/#(\d+)/)||[])[1];
function dCust(){ const id=String(TF?.cust||"").split(" ")[0], c=NC_CUST.find(x=>x.id===id); return c?ncCustAt(c):null; }
function dAddrGroups(){ const g=[], c=dCust();
  g.push([`Customer · ${c?c.name:"QUALITY FINISHES"}`, c?c.addrs.map(ncAddr):PT_ADDR0]);
  ["p2","p3","p4","p5","p6"].forEach(k=>{ const p=dAll().find(x=>x.id===dIdOf(TF?.[k])); if(p) g.push([`${TF.roles?.[k]||"Associated party"} · ${p.name} · #${p.id}`,[ncAddr(p)]]); });
  return g; }
document.addEventListener("click",ev=>{ const b=ev.target.closest("#ptForm [data-tfgo]"); if(!b||!P.on) return; const k=b.dataset.tfgo;
  if(k==="addr"){ ev.stopPropagation(); const m=q("#addrMenu"); if(!m) return; if(!m.hidden){ addrMenu(false); return; }
    const g=dAddrGroups(); PT_ADDRS.length=0; let h=""; g.forEach(([t,as])=>{ h+=`<div class="grp">${e_(t)}</div>`; as.forEach(a=>{ h+=`<button type="button" data-addr="${PT_ADDRS.length}">${e_(a)}</button>`; PT_ADDRS.push(a); }); });
    m.innerHTML=h; m.hidden=false; q("#pf-addr").setAttribute("aria-expanded","true"); m.querySelector("button")?.focus(); return; }
  if(/^p[2-6]$/.test(k)){ ev.stopPropagation(); dPartyMenu(b,k); } },true);
function dPartyMenu(b,k){ q("#dpMenu")?.remove(); const box=b.closest(".pf-box"), role=TF.roles?.[k]||"", kinds=NC_SLOTS.find(x=>x[1]===role)?.[2]||[];
  const all=dAll(), list=[...all.filter(p=>kinds.includes(p.kind)),...all.filter(p=>!kinds.includes(p.kind))];
  box.insertAdjacentHTML("beforeend",`<div class="menu pf-menu" id="dpMenu" role="menu"><div class="grp">Client accounts</div>${list.map(p=>`<button type="button" role="menuitem" data-dpk="${k}" data-dpid="${p.id}">${e_(ncPLabel(p))}<span class="dpm">${e_(p.kind)} · ${e_(ncAddr(p))}</span></button>`).join("")}</div>`);
  q("#dpMenu button")?.focus(); }
document.addEventListener("click",ev=>{ const o=ev.target.closest("[data-dpid]"); const m=q("#dpMenu");
  if(o){ const k=o.dataset.dpk, p=dAll().find(x=>x.id===o.dataset.dpid); m?.remove(); if(!p) return; TF[k]=ncPLabel(p); S.dirty=true;
    if(typeof renderPTab==="function") renderPTab(); if(typeof renderSend==="function") renderSend(); q("#pf-"+k)?.focus();
    if(!TF.addr) barToast("Added to the quote",`${p.who}'s address is now in Delivery Address's list, under Ship to.`); return; }
  if(m&&!ev.target.closest("#dpMenu,[data-tfgo]")) m.remove(); });
document.addEventListener("keydown",ev=>{ if(ev.key==="Escape"&&q("#dpMenu")){ const k=q("#dpMenu button")?.dataset.dpk; q("#dpMenu").remove(); q("#pf-"+k)?.focus(); } });

function refreshTools(){
  const n=missingKeys().length, d=q("#pDot"); d.hidden=!n; q("#pDotLbl").textContent=n?`${n} field${n>1?"s":""} needed before you send`:"";
  renderFacts();
}
function applyFold(){ document.body.classList.toggle("prop-fold",P.on&&P.fold); syncFtab(); if(typeof fitPanes==="function") fitPanes(); if(typeof placeBar==="function") placeBar(); }

/* wrap v2: the field tabs all open Details; opening a tool unfolds the column */
const oSetPTab=setPTab;
setPTab=function(n){ if(P.on&&n>=0&&n<=3) n=5; if(!P.on&&(n===5||n===6)) n=4; if(P.on&&P.fold){ P.fold=false; applyFold(); } oSetPTab(n); };
const oRenderQuote=renderQuote;
renderQuote=function(){ oRenderQuote.apply(this,arguments); lineMeta(); if(P.on) refreshTools(); };
/* Item #, warehouse status and ATP under every compact line's title (Sam, Dec 4; SC call, Dec 3: ATP and warehouse status
   are critical, and production shows them right under the product). Show details off hides the details row, so each
   compact line gets one grey caption line with the same values: "HNHK-N · Whse status 20 · ATP 4". Show details on already
   shows them, so nothing is added. Values come from v2's own pdetails helpers (atpInfo, fmtLong); the ATP tooltip stays on
   the details row. */
function lineMeta(){ if(S.det) return;
  document.querySelectorAll("#rooms .line.compact[data-lsku]").forEach(el=>{
    const nm=el.querySelector(":scope>.nm"), pn=nm&&nm.querySelector(":scope>.pn"); if(!pn||nm.querySelector(":scope>.lmeta")) return;
    const r=S.quote.rooms.find(x=>x.name===el.dataset.lroom), l=r&&r.lines.find(x=>x.sku===el.dataset.lsku), p=l&&CAT.find(x=>x.sku===l.sku); if(!p) return;
    const a=atpInfo(p,l), n=a.qty.toLocaleString("en-US"), atp=a.from?`${n} from ${fmtLong(a.from)}`:n;
    const w=p.whst==null?"—":p.whst, st=p.st==null?"—":p.st, sku=p.same||p.sku;
    const s=document.createElement("small"); s.className="lmeta";
    s.title=`Item # ${sku} · Status ${p.st==null?"not available":p.st} · Warehouse status ${p.whst==null?"not available":p.whst} · Available to Promise (ATP) ${atp}`;
    s.innerHTML=`<span>${findHl(sku,isFindHit(r.name,l.sku),true)}</span> · <span class="lms">Status ${st}</span> · <span class="lmw">Whse ${w}</span> · <span class="lma">ATP ${atp}</span>`;
    pn.after(s); }); }
/* Things to fix: a missing field is in Details now, not on a tab */
const oSendItems=sendItems;
/* An expired quote can't be sent (QOM-2659, production since Dec 2): the client's payment link refuses it, so Send does too, for every
   role. Its own blocker, first, with production's words and Refresh Quote as the way out. */
sendItems=function(){ let it=oSendItems.apply(this,arguments);
  const ex=typeof pDate==="function"&&QI.expires?pDate(QI.expires):null, today=new Date(new Date().toDateString());
  if(ex&&!isNaN(ex)&&ex<today&&!(window.qomOrd&&qomOrd.pay&&qomOrd.pay!=="none")){ const on=ex.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
    it=[{id:"expired",st:"block",t:"Quote expired",d:`This quote expired on ${on}. Run Refresh Quote before sending.`,a:["refreshQuote","Refresh Quote"],i:-1},...it]; }
  if(!P.on) return it;
  const names=Object.fromEntries(SECS.map(([id,t])=>[id,t]));
  return it.map(x=>x.id&&x.id.startsWith("f-")?{...x,d:`Required in Details · ${names[secOf(x.id.slice(2))]||"Quote"}`}:x); };
const oSendAction=sendAction;
sendAction=function(a){ if(a==="refreshQuote"){ if(typeof window.qomRefreshAsk==="function") window.qomRefreshAsk(document.activeElement); return; } return oSendAction.apply(this,arguments); };
/* Before you send folds the open tool, so the quote keeps its width */
const oOpenSend=openSend;
/* Before you send opens at its top (Sam, Dec 9: "a weird gap under things to fix"): v2 kept the body's scroll between openings, so after
   See full breakdown had scrolled it down, the next open showed only the blank bottom edge of Things to fix under the header. An open
   with no section starts at 0; a jump to a section still scrolls there, and one that lands within 40px of the top (Things to fix, the first
   section, landed 18px down with its title against the header) goes back to 0. */
openSend=function(auto,to){ const b=document.querySelector("#sendPanel .sp-body"); oOpenSend.apply(this,arguments); if(b&&(!to||b.scrollTop<=40)) b.scrollTop=0; /* reset once it shows: a hidden panel ignores scrollTop */ if(P.on&&!P.fold){ P.fold=true; applyFold(); } };

document.addEventListener("click",ev=>{
  if(!P.on) return;
  const t=ev.target.closest("a.ptool"); if(t){ ev.preventDefault(); ev.stopPropagation(); const n=+t.dataset.ptab;
    if(S.ptab===n&&!P.fold){ P.fold=true; applyFold(); } else { if(P.fold){ P.fold=false; applyFold(); } setPTab(n); if(n===4) q("#q")?.focus(); }
    t.focus(); return; }
  const g=ev.target.closest("[data-pgo]"); if(g){ goField(g.dataset.pgo); return; }
  const s=ev.target.closest("[data-dsec]"); if(s){ const el=q("#dsec-"+s.dataset.dsec); dPick={id:s.dataset.dsec,t:Date.now()}; fitDspacer(); if(s.dataset.dsec===SECS[0][0]){ const v=q("#ptView"); if(!v) return; if(v.scrollHeight>v.clientHeight&&getComputedStyle(v).overflowY!=="visible") v.scrollTop=0; else v.scrollIntoView({block:"start"}); } else el?.scrollIntoView({block:"start"}); syncDnav(); return; }
  if(ev.target.closest("[data-dassoc]")){ P.assoc=true; renderPTab(); q("#pf-p2")?.focus(); return; }
  if(ev.target.closest("#pPdfBtn")){ openPdf(); return; }
},true);
/* the tab for the section in view is current; a clicked tab stays current even when its section is too short to reach the top */
let dPick=null;
/* Team is the last and shortest section: a spacer after it lets it scroll up to the tabs like the others */
function fitDspacer(){ const sp=q(".dspacer"), last=[...document.querySelectorAll(".dsech")].pop(); if(!sp||!last) return;
  const v=q("#ptView"), own=v&&getComputedStyle(v).overflowY!=="visible"&&v.scrollHeight>v.clientHeight-1;
  const view=own?v.clientHeight:window.innerHeight-(q("#pbar")?.offsetHeight||0);
  sp.style.height="0px"; const h=sp.getBoundingClientRect().top-last.getBoundingClientRect().top;
  sp.style.height=Math.max(0,view-h-parseFloat(getComputedStyle(last).scrollMarginTop||0))+"px"; }
function syncDnav(){ const nav=q(".dnav"); if(!nav) return; const secs=[...document.querySelectorAll(".dsech")].filter(x=>x.getClientRects().length||x.id==="dsec-"+SECS[0][0]); if(!secs.length) return;
  let id; if(dPick&&Date.now()-dPick.t<700) id=dPick.id;
  else { const line=nav.getBoundingClientRect().bottom+20; id=secs[0].id.slice(5); secs.forEach(x=>{ if(x.getBoundingClientRect().top<=line) id=x.id.slice(5); });
    const v=q("#ptView"); if(v&&v.scrollHeight>v.clientHeight&&v.scrollTop+v.clientHeight>=v.scrollHeight-2) id=secs[secs.length-1].id.slice(5); }
  nav.querySelectorAll("[data-dsec]").forEach(b=>b.setAttribute("aria-current",b.dataset.dsec===id?"true":"false")); }
let dRaf=0; document.addEventListener("scroll",()=>{ if(!P.on||dRaf) return; dRaf=requestAnimationFrame(()=>{ dRaf=0; syncDnav(); }); },true);
function goField(k){ setPTab(5); const el=q("#pf-"+k); if(el){ el.scrollIntoView({block:"center"}); el.focus({preventScroll:true}); } }

/* ---------- PDF preview: opens over the page ---------- */
const pdf=document.createElement("div"); pdf.className="pdfdlg"; pdf.hidden=true;
/* Generated on, Regenerate preview and the loading state come from today's PDF Preview tab (Sam, Dec 16, QOM-3557). Generated on is
   when the PDF on screen was made; Regenerate preview waits for a save (today's tooltip) and rests for a few moments after each run;
   while a PDF is made (it can take a while) the PDF area shows today's loader with "Generating...". Then Download, Open in new tab
   (today's bottom bar has both; SCs found it hard to use at their sizes and zoom) and close. */
const PDF_NT='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>'; /* Lucide external-link */
const PDF_RW='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/></svg>'; /* Lucide refresh-cw */
const PDF_DL='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/></svg>'; /* Lucide download */
pdf.innerHTML=`<div class="pdfcard" role="dialog" aria-modal="true" aria-labelledby="pdfT"><div class="pdfhd"><div class="pdfhl"><h2 id="pdfT">Sales quote PDF · preview</h2><div class="pdfseg" id="pdfSeg" role="group" aria-label="PDF version" hidden><button type="button" data-pdfmode="trade" aria-pressed="true">Customer price</button><button type="button" data-pdfmode="list" aria-pressed="false">List price</button></div></div><div class="pdfacts"><span class="pdfgen" id="pdfGen"></span><button type="button" class="btn ghost" id="pdfRegen">Regenerate preview${PDF_RW}</button><button type="button" class="xbtn" id="pdfDl" aria-label="Download PDF" title="Download PDF">${PDF_DL}</button><button type="button" class="xbtn" id="pdfNt" aria-label="Open PDF in new tab" title="Open in new tab">${PDF_NT}</button><button type="button" class="xbtn" id="pdfX" aria-label="Close preview">${IC.x}</button></div></div><div class="pdfnotes"><div class="pdfnote pdfnote--list" id="pdfListNote" hidden><b>List price version:</b> list prices, with no discount shown.</div><div class="pdfnote" id="pdfNote" hidden>Showing the last saved version. Save to include your changes.</div><div class="pdfnote" id="pdfFrNote" hidden>Freight isn't in this PDF yet. Calculate it before you send the quote.</div></div><div class="pdfbody" id="pdfBody"></div></div>`;
document.body.append(pdf);
/* the cover sheet lists everyone on the job with their account number (SC call, Dec 8: in JDE the account number showed there, so a
   homeowner with no phone or email yet still reads as someone; v2's block was empty) */
function pdfParties(){ if(!TF) return ""; const rows=[["Primary specifier contact",TF.aspec],['Delivery contact ("Ship To")',TF.shipto],['Payer contact ("Bill To")',TF.billto],
    ...["p2","p3","p4","p5","p6"].map((k,i)=>[TF.roles?.[k]||"Associated party "+(i+2),TF[k]])].filter(r=>r[1]);
  const acct=v=>{ if(/#\d+/.test(v)) return v; const nm=String(v).split(" · ").pop(), a=[...dAll(),...NC_CUST].find(x=>x.name===nm); return a?`${v} · #${a.id}`:v; };
  rows.forEach(r=>r[1]=acct(r[1]));
  return rows.length?`<div class="pdfpty">${rows.map(([l,v])=>`<div><span>${e_(l)}</span>${e_(v)}</div>`).join("")}</div>`:`<div class="pdfpty"><div>None yet</div></div>`; }
/* a quote made in New quote fills the cover sheet's top from what was picked (Sam, Dec 8); the mock quote keeps v2's values.
   Sold to is the customer (production's Customer tooltip: "similar to your Sold To in JDE"), its contact the Payer contact ("Payer
   Contact (Sold To)" in Confluence's Required Fields). */
function pdfFill(h){ if(!TF?.fromNew) return h; const c=dCust(), ca=c?.addrs[0], br=x=>x.filter(Boolean).map(e_).join("<br>"), dash=v=>v?e_(v):"—";
  const pj=TF.proj?TF.proj.split(" · ")[0]:TF.desc, pn=TF.proj?TF.proj.split(" · ")[1]:"";
  return h.split(`<b>PROJECT NAME:</b>${esc(QI.project)}`).join(`<b>PROJECT NAME:</b>${dash(pj)}`)
    .replace(`<b>QUOTE DESCRIPTION</b>${esc(QI.desc)}`,`<b>QUOTE DESCRIPTION</b>${dash(TF.desc)}`)
    .replace(`<b>SOLD TO:</b><br>${esc(QI.payer)}<br>${QI.addr.map(esc).join("<br>")}`,`<b>SOLD TO:</b><br>${br([c?.name,ca?.a1,ca?.a2,ca?.city,ncCountry(c||{wh:"US"})==="US"?"United States":"United Kingdom"])}`)
    .replace(`<b>SHIP TO:</b><br>${QI.addr.map(esc).join("<br>")}`,`<b>SHIP TO:</b><br>${TF.addr?br(TF.addr.split(", ").reduce((o,x,i,a)=>(i===a.length-2?o.push(x+", "+a[i+1]):i<a.length-2&&o.push(x),o),[])):"Not known yet"}`)
    .replace(`<b>SOLD TO CONTACT:</b><br><br><b>DELIVERY CONTACT:</b>`,`<b>SOLD TO CONTACT:</b><br>${dash(TF.billto)}<br><br><b>DELIVERY CONTACT:</b><br>${dash(TF.shipto)}`)
    .replace(`<b>CUSTOMER PO:</b>`,`<b>CUSTOMER PO:</b> ${e_(TF.po||"")}`).replace(`<b>PROJECT NUMBER:</b>`,`<b>PROJECT NUMBER:</b> ${e_(pn||"")}`)
    .replace(`<b>SHIPPING METHOD:</b> Standard Shipping`,`<b>SHIPPING METHOD:</b> ${dash(TF.svc)}`); }
/* Customer price / List price switch (Sam, Nov 24 and Dec 16, QOM-3557; Kelli's spec, SP 1709015041, offered "a toggle or second tab",
   and this is the toggle): on the quotes today's List Price Preview tab shows for, a customer priced at any level but List (Trade,
   Boutique Partner, Employee, Wholesale, Exclusive Builder; Commercial customers come through as Trade), with list-price-pdf on. Not
   "Trade": for a boutique or employee customer that's the wrong word. Here: Pricing › Trade in the demo bar, or the Commercial view,
   with the flag taken as on. Each version is its own PDF, made and timed on its own, as today's cache keeps one per quote and mode.
   Mock list prices are 25% over the quote's, so the two read differently. The list version says so at the top of the dialog and in its
   file name (today's, kept: "No Discount" in a file name would tell the homeowner there is a discount). */
const pdfHasList=()=>window.qomOrd?.mode==="trade"||S.view==="commercial";
const pdfFile=()=>PDFX.mode==="list"?"6000024967_Quotation_List_Price.pdf":"quote-6000024967.pdf";
const PDFX={mode:"trade",gen:{},base:{},busy:{},txt:{},rest:0};
const pdfWhen=d=>d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"})+", "+d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
const pdfAsking=()=>!!q("#pdfBody .pdfask");
/* "Freight isn't in this PDF yet" (QOM-3557; Kelley and Sam, Dec 17): QOM's Save sets freight and tax to 0, so the PDF of a save leaves
   freight out until M3 runs it again. PDF_FR holds the saved copies (S.base) M3 has run freight on; a save makes a new copy, without it.
   It follows the saved quote, so Preview saved version keeps a saved quote's freight. No line at no charge (no freight needed) or with no products.
   The mock PDF itself always prints FREIGHT $0.00. */
const PDF_FR=new WeakSet();
const pdfNoFreight=()=>{ const o=window.qomOrd; return !(o&&!["std","trade"].includes(o.mode))&&!!S.base&&!PDF_FR.has(S.base)&&S.base.rooms.some(r=>r.lines.length); };
const pdfOff=b=>b?.getAttribute("aria-disabled")==="true";
function pdfDis(b,why,tip){ b.setAttribute("aria-disabled",why?"true":"false"); if(why) b.title=why; else if(tip) b.title=tip; else b.removeAttribute("title"); }
function pdfPaint(){ const m=PDFX.mode, busy=PDFX.busy[m], ask=pdfAsking();
  q("#pdfGen").textContent=PDFX.gen[m]&&!busy&&!ask?"Generated on "+pdfWhen(PDFX.gen[m]):"";
  pdfDis(q("#pdfRegen"),busy?"Generating...":S.dirty?"You must save the quote before regenerating the preview":PDFX.rest>Date.now()?"Regenerate will be available again in a few moments":"");
  pdfDis(q("#pdfDl"),busy||ask?"Download unlocks when the PDF shows":"","Download "+pdfFile());
  pdfDis(q("#pdfNt"),busy||ask?"Open in new tab unlocks when the PDF shows":"","Open in new tab");
  q("#pdfListNote").hidden=m!=="list"||ask;
  q("#pdfNote").hidden=!S.dirty||ask;
  q("#pdfFrNote").hidden=ask||!pdfNoFreight(); }
function pdfSegPaint(){ const on=pdfHasList(); q("#pdfSeg").hidden=!on; if(!on) PDFX.mode="trade";
  q("#pdfSeg").querySelectorAll("[data-pdfmode]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.pdfmode===PDFX.mode?"true":"false")); }
/* the PDF is of the last save, so with unsaved changes the mock page is drawn from the saved copy (S.base, TF_BASE) */
function pdfFillBody(){ const live=S.quote, liveTF=TF;
  if(S.dirty&&S.base){ S.quote=S.base; if(TF_BASE) TF=TF_BASE; }
  try{ const ls=PDFX.mode==="list"?S.quote.rooms.flatMap(r=>r.lines):[], u=ls.map(l=>l.unit); let h;
    ls.forEach(l=>l.unit=Math.round(l.unit*1.25));
    try{ h=pdfFill(pdfHtml()); } finally{ ls.forEach((l,i)=>l.unit=u[i]); }
    if(PDFX.mode==="list") h=h.replace(/(<div class="pdftitle">)(Sales Quote|Quote Detail)(<\/div>)/g,"$1$2 · List Price$3");
    q("#pdfBody").innerHTML=h; q("#pdfBody .pdfsec.tall")?.insertAdjacentHTML("beforeend",pdfParties()); }
  finally{ S.quote=live; TF=liveTF; } }
/* "Generating..." is today's loader; after Save and preview it reads "Updating PDF…" (the brief, Dec 16) */
function pdfLoading(txt){ if(!q("#pdfBody .pdfload")) q("#pdfBody").insertAdjacentHTML("afterbegin",`<div class="pdfload" role="status"><span class="pdfspin" aria-hidden="true"></span>${txt||PDFX.txt[PDFX.mode]||"Generating..."}</div>`); }
/* making a PDF takes a while: 1.8 s here, and 4 s for List Price, which is slow on staging (over a minute on Dec 16) */
function pdfMake(done,txt){ const m=PDFX.mode, base=S.base; PDFX.busy[m]=true; PDFX.txt[m]=txt; pdfLoading(txt); pdfPaint();
  setTimeout(()=>{ PDFX.busy[m]=false; PDFX.gen[m]=new Date(); PDFX.base[m]=base;
    if(!pdf.hidden&&PDFX.mode===m&&!pdfAsking()) pdfFillBody(); done?.(); if(!pdf.hidden) pdfPaint(); },m==="list"?4000:1800); }
/* a version made before the latest save is made again (a save clears today's cache); otherwise it shows at once */
function pdfShow(txt){ const m=PDFX.mode;
  if(PDFX.busy[m]){ q("#pdfBody").innerHTML=""; pdfLoading(); pdfPaint(); return; }
  if(PDFX.gen[m]&&PDFX.base[m]===S.base){ pdfFillBody(); pdfPaint(); } else { q("#pdfBody").innerHTML=""; pdfMake(undefined,txt); } }
/* with unsaved changes the dialog asks first (Sam, Dec 16, from the SC interviews: a PDF older than the quote, with no warning, was a
   complaint). Save and preview runs the bar's Save, greyed with Save's reason when Save is; Preview saved version shows the saved PDF (copy: Sam, Dec 16). */
function pdfSaveWhy(){ const F=footState(); return SEND.saving?"Saving to M3…":F.run?"Save unlocks when freight is done":F.bad?"Fix the quantities marked in the quote to save":F.ess||""; }
function pdfAsk(){ q("#pdfBody").innerHTML=`<div class="pdfask" role="group" aria-labelledby="pdfAskT"><h3 id="pdfAskT">Unsaved changes</h3><p>Save your changes to include them in the PDF, or preview the last saved version.</p><div class="pdfaskb"><button type="button" class="btn" id="pdfSave" aria-describedby="pdfAskWhy">Save and preview</button><button type="button" class="btn ghost" id="pdfLast">Preview saved version</button></div><p class="pdfaskwhy" id="pdfAskWhy" hidden></p></div>`;
  pdfAskPaint(); pdfPaint(); }
/* when Save is blocked, its reason shows under the buttons as well as in the tooltip, which the keyboard and touch can't reach on a
   disabled button (Kelley and Sam, Dec 17). Not while saving: the button itself reads "Saving…" then. */
function pdfAskPaint(){ const why=pdfSaveWhy(), w=q("#pdfAskWhy"); pdfDis(q("#pdfSave"),why); if(!w) return; w.textContent=SEND.saving?"":why; w.hidden=SEND.saving||!why; }
function pdfSaveAndPreview(){ const b=q("#pdfSave"); if(pdfOff(b)) return;
  saveQuote(); b.textContent="Saving…"; pdfDis(b,"Saving to M3…"); pdfDis(q("#pdfLast"),"Saving to M3…");
  const wait=()=>{ if(pdf.hidden) return; if(SEND.saving){ setTimeout(wait,100); return; } if(S.dirty) pdfAsk(); else pdfShow("Updating PDF…"); };
  setTimeout(wait,100); }
/* freight still "done" here means M3 ran it on the saved copy and no edit has cleared it yet (renderSend clears it on the first edit) */
if(typeof renderSend==="function"){ const oRS=renderSend; renderSend=function(){ if(SEND.freight==="done"&&S.base) PDF_FR.add(S.base); const r=oRS.apply(this,arguments);
  if(SEND.freight==="done"&&!S.dirty&&S.base) PDF_FR.add(S.base);
  if(!pdf.hidden){ if(pdfAsking()&&!SEND.saving&&S.dirty) pdfAskPaint(); pdfPaint(); }
  return r; }; }
function openPdf(){ pdf.hidden=false; document.body.classList.add("pdfopen"); pdfSegPaint(); q("#pdfX").focus();
  if(S.dirty&&!SEND.saving) pdfAsk(); else pdfShow(); }
function closePdf(){ pdf.hidden=true; document.body.classList.remove("pdfopen"); q("#pPdfBtn").focus(); }
/* Open in new tab shows the version on screen on its own page, named as its download */
function pdfOpenTab(){ if(pdfOff(q("#pdfNt"))) return; const w=window.open("","_blank"); if(!w){ showToast("The browser blocked the new tab."); return; }
  const css=[...document.querySelectorAll('style,link[rel="stylesheet"]')].map(s=>s.outerHTML).join("");
  w.document.write(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>${pdfFile()}</title>${css}</head><body style="margin:0"><div class="pdfbody" style="overflow:visible;min-height:100vh">${q("#pdfBody").innerHTML}</div></body></html>`);
  w.document.close(); }
function pdfRegen(){ if(pdfOff(q("#pdfRegen"))) return;
  pdfMake(()=>{ PDFX.rest=Date.now()+30000; setTimeout(()=>{ if(!pdf.hidden) pdfPaint(); },30050); }); }
pdf.addEventListener("click",ev=>{ const t=ev.target, s=t.closest("[data-pdfmode]");
  if(t===pdf||t.closest("#pdfX")) closePdf();
  else if(t.closest("#pdfRegen")) pdfRegen();
  else if(t.closest("#pdfDl")){ if(!pdfOff(q("#pdfDl"))) showToast("✓ Downloaded "+pdfFile(),"ok"); }
  else if(t.closest("#pdfNt")) pdfOpenTab();
  else if(t.closest("#pdfSave")) pdfSaveAndPreview();
  else if(t.closest("#pdfLast")){ if(!pdfOff(q("#pdfLast"))) pdfShow(); }
  else if(s&&s.dataset.pdfmode!==PDFX.mode){ PDFX.mode=s.dataset.pdfmode; pdfSegPaint(); if(pdfAsking()) pdfPaint(); else pdfShow(); } });

/* ---------- global search ---------- */
const gs=document.createElement("button"); gs.type="button"; gs.className="gsbtn"; gs.id="gsBtn"; gs.setAttribute("aria-haspopup","dialog");
gs.innerHTML=`${IC.search}<span class="gsl">Search</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?"⌘":"Ctrl "}K</kbd>`;
gs.setAttribute("aria-label","Search clients, projects, quotes and orders");
/* full or folded rail: under the wordmark; phone-width top bar: inside the bar, on the right */
function placeGs(){ const top=q(".railtop"); if(document.documentElement.classList.contains("topnav")){ if(gs.parentNode!==top) top.append(gs); } else if(gs.previousElementSibling!==top) top.after(gs); }
placeGs(); new MutationObserver(placeGs).observe(document.documentElement,{attributes:true,attributeFilter:["class"]});
const pal=document.createElement("div"); pal.className="gsdlg"; pal.hidden=true;
pal.innerHTML=`<div class="gspal" role="dialog" aria-modal="true" aria-label="Search QOM"><div class="gsin">${IC.search}<input id="gsQ" type="text" role="combobox" aria-expanded="true" aria-controls="gsList" aria-autocomplete="list" placeholder="Search clients, projects, quotes and orders" autocomplete="off"><kbd>Esc</kbd></div><div class="gslist" id="gsList" role="listbox" aria-label="Results"></div><div class="gsfoot"><span><kbd>↑</kbd> <kbd>↓</kbd> to move</span><span><kbd>Enter</kbd> to open</span><span>Mock data</span></div></div>`;
document.body.append(pal);
/* the index: built from the Quotes list's mock rows */
const IDX=(()=>{ const out=[], seen=new Set();
  QL.rows.forEach(r=>{ out.push({g:"Quotes",t:`${r.id} · ${title(r.cust)}`,m:`${r.desc} · ${r.type}`,id:r.id,kind:"quote"});
    if(!seen.has("c"+r.cust)){ seen.add("c"+r.cust); out.push({g:"Clients",t:title(r.cust),m:"Client",kind:"client"}); }
    if(r.project&&r.project!=="-"&&!seen.has("p"+r.project+r.cust)){ seen.add("p"+r.project+r.cust); out.push({g:"Projects",t:r.project,m:title(r.cust),kind:"project"}); }
    });
  return out; })();
/* Orders come from the Quotes & orders list (converted quotes and orders keyed in M3), read when the palette opens so they match it;
   picking one opens the order page (Dec 3). They were made-up numbers from the old list's M3 ID column, and opened nothing */
const ordIdx=()=>(window.qlxOrders?window.qlxOrders():[]).map(o=>({g:"Orders",t:`Order ${o.ord}`,m:`${o.cust}${o.proj?" · "+o.proj:""}${o.quote?" · from quote "+o.quote:" · no QOM quote"}`,kind:"order",ord:o.ord}));
const syncOrdIdx=()=>{ for(let i=IDX.length-1;i>=0;i--) if(IDX[i].kind==="order") IDX.splice(i,1); IDX.push(...ordIdx()); };
const GROUPS=["Clients","Projects","Quotes","Orders"];
const RECENT=()=>[IDX.find(x=>x.id==="6000024967"),IDX.find(x=>x.kind==="client"&&x.t==="Quality Finishes"),IDX.find(x=>x.kind==="project"),IDX.filter(x=>x.kind==="quote")[3],IDX.find(x=>x.kind==="order")].filter(Boolean);
let gsHits=[], gsCur=0, gsFrom=null;
function gsMatch(x,words,noS){ const hay=(x.t+" "+x.m+(noS?"":" "+(x.s||""))).toLowerCase(); const w=hay.split(/[^a-z0-9]+/).filter(Boolean); return words.every(t=>w.some(y=>y.startsWith(t))); }
const hl=(s,words)=>{ let h=e_(s); words.forEach(t=>{ h=h.replace(new RegExp("(^|[^a-z0-9])("+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),"$1<mark>$2</mark>"); }); return h; };
function gsRender(){ const v=q("#gsQ").value.trim().toLowerCase(), words=v.split(/\s+/).filter(Boolean), L=q("#gsList");
  if(!words.length){ gsHits=RECENT(); L.innerHTML=`<div class="gsgrp">Recent</div>`+gsHits.map((x,i)=>item(x,i,[])).join(""); }
  else { gsHits=[]; let html="";
    GROUPS.forEach(g=>{ const hs=IDX.filter(x=>x.g===g&&gsMatch(x,words)).slice(0,5); if(!hs.length) return; html+=`<div class="gsgrp" role="presentation">${g}</div>`+hs.map(x=>{ gsHits.push(x); return item(x,gsHits.length-1,words); }).join(""); });
    L.innerHTML=html||`<div class="gsnone">No clients, projects, quotes or orders match "${e_(v)}".</div>`; }
  gsCur=Math.min(gsCur,Math.max(0,gsHits.length-1)); gsSel(); }
function item(x,i,words){ const ic={client:IC.user,project:IC.folder,quote:IC.quote,order:IC.order}[x.kind];
  return `<button type="button" class="gsit" role="option" id="gsi${i}" data-gsi="${i}" aria-selected="false"><span class="gsic">${ic}</span><span class="gst">${hl(x.t,words)}</span><span class="gsm">${hl(x.m+(words.length&&x.s&&!gsMatch(x,words,true)?" · "+x.s:""),words)}</span></button>`; }
function gsSel(){ document.querySelectorAll(".gsit").forEach(b=>b.setAttribute("aria-selected",String(+b.dataset.gsi===gsCur))); const c=q("#gsi"+gsCur); q("#gsQ").setAttribute("aria-activedescendant",c?c.id:""); c?.scrollIntoView({block:"nearest"}); }
function gsOpen(){ if(!P.on) return; syncOrdIdx();
  /* delivery address and specifier match too (Sam, Dec 4): a contractor calls with the job's address */
  if(window.qlxExtra) IDX.forEach(x=>{ if(x.kind!=="client") try{ x.s=window.qlxExtra(x.kind,x.kind==="order"?x.ord:x.kind==="project"?x.t:x.id)||""; }catch(e){ x.s=""; } }); /* a project the list doesn't know has no summary */ gsFrom=document.activeElement; pal.hidden=false; q("#gsQ").value=""; gsCur=0; gsRender(); q("#gsQ").focus(); }
function gsClose(){ pal.hidden=true; (gsFrom&&gsFrom.isConnected?gsFrom:gs).focus(); }
function gsGo(x){ if(!x) return; gsClose();
  const onQuote=!document.body.classList.contains("page-quotes")&&!document.body.classList.contains("page-create");
  if(x.kind==="quote"&&x.id==="6000024967"){ if(onQuote){ showToast("You're on quote 6000024967."); return; } leaveCreate(); setPage("quote"); return; }
  if(x.kind==="order"&&window.qomOpenOrder){ const o=()=>{ leaveCreate(); setPage("quotes"); window.qomOpenOrder(x.ord); }; if(onQuote&&S.dirty) guard(o); else o(); return; }
  const go=()=>showToast(`Opening ${x.kind==="quote"?"quote "+x.id:x.t} isn't built in the prototype.`);
  if(onQuote&&S.dirty) guard(go); else go(); }
gs.addEventListener("click",gsOpen);
pal.addEventListener("click",ev=>{ if(ev.target===pal){ gsClose(); return; } const b=ev.target.closest("[data-gsi]"); if(b) gsGo(gsHits[+b.dataset.gsi]); });
pal.addEventListener("mousemove",ev=>{ const b=ev.target.closest("[data-gsi]"); if(b&&+b.dataset.gsi!==gsCur){ gsCur=+b.dataset.gsi; gsSel(); } });
q("#gsQ").addEventListener("input",()=>{ gsCur=0; gsRender(); });
q("#gsQ").addEventListener("keydown",ev=>{
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); if(!gsHits.length) return; gsCur=(gsCur+(ev.key==="ArrowDown"?1:-1)+gsHits.length)%gsHits.length; gsSel(); }
  else if(ev.key==="Enter"){ ev.preventDefault(); gsGo(gsHits[gsCur]); }
  else if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); gsClose(); }
  else if(ev.key==="Tab"){ ev.preventDefault(); } });
document.addEventListener("keydown",ev=>{
  if(P.on&&(ev.metaKey||ev.ctrlKey)&&!ev.altKey&&ev.key.toLowerCase()==="k"){ ev.preventDefault(); pal.hidden?gsOpen():gsClose(); return; }
  if(ev.key==="Escape"&&!pdf.hidden){ ev.preventDefault(); ev.stopPropagation(); closePdf(); }
},true);

/* leaving a quote with unsaved changes: Save, Discard or Stay (QOM-3563)
   Sam, Dec 16, 2026, checked against prod: Save and leave is greyed whenever the bar's Save is (freight running, quantities not in
   sold increments, a required Essential Quote Info field empty), with Save's own tooltip, and focus starts on Stay instead; it leaves
   only once the save succeeds, and a failed save keeps the SC on the quote with the bar's "Save failed". Escape or a click outside is Stay.
   Closing the tab or reloading with unsaved changes gets the browser's own warning (prod has none today; browsers allow no custom wording). */
function guard(then,from){ const n=typeof linesChanged==="function"?linesChanged():0, F=footState(), blocked=!!(F.bad||F.ess||F.run||SEND.saving);
  const tip=blocked?($("#tipSave")?.textContent||""):"";
  const d=document.createElement("div"); d.className="dlgwrap gsguard";
  d.innerHTML=`<div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="gdT" aria-describedby="gdD"><h2 id="gdT">Leave this quote?</h2><p id="gdD" class="dlgwhat" style="margin:0 0 24px">${n?n+" line"+(n>1?"s":"")+" changed":"Your changes"} on quote 6000024967 ${n===1?"isn't":"aren't"} saved.</p><div class="dlgbtns"><button type="button" class="btn ghost" data-gd="stay">Stay</button><button type="button" class="btn ghost" data-gd="discard">Discard and leave</button><span class="pb-tw gdtw"><button type="button" class="btn" data-gd="save"${blocked?' aria-disabled="true" aria-describedby="gdTip"':""}>Save and leave</button>${blocked?`<span class="pb-tip" id="gdTip" role="tooltip">${tip}</span>`:""}</span></div></div>`;
  document.body.append(d); d.querySelector(blocked?'[data-gd="stay"]':'[data-gd="save"]').focus();
  const back=()=>(from&&from.isConnected&&from.offsetParent!==null?from:gs).focus(), stay=()=>{ d.remove(); back(); };
  d.addEventListener("click",ev=>{ if(d.dataset.saving) return; const b=ev.target.closest("[data-gd]"); if(!b&&ev.target!==d) return; const k=b?b.dataset.gd:"stay";
    if(k==="save"){ if(b.getAttribute("aria-disabled")==="true") return;
      d.dataset.saving="1"; b.textContent="Saving…"; d.querySelectorAll("button").forEach(x=>x.setAttribute("aria-disabled","true")); saveQuote();
      const wait=()=>{ if(SEND.saving){ setTimeout(wait,100); return; } d.remove(); if(!S.dirty&&!SEND.failed) then(); else back(); }; wait(); }
    else if(k==="discard"){ d.remove(); discardChanges(); then(); } else stay(); });
  d.addEventListener("keydown",ev=>{ if(ev.key==="Escape"&&!d.dataset.saving){ ev.stopPropagation(); stay(); } }); }
/* every other way off the quote asks too (Sam, Dec 16, 2026, QOM-3563): the top bar's links and logo, New quote, Recently opened,
   the breadcrumb and the old side rail. Caught on window in the capture phase, ahead of every layer's own handler (quotes-list.js
   stops the event on document); once the SC saves or discards, the same click is sent again and goes through as usual.
   Browser Back and Forward ask from wayback.js's popstate, through window.qomLeaveGuard. */
const LEAVES='#tnBar .tnlinks a, #tnBar a.tnmark, #tnBar [data-tn="new"], #propNew, .rail a.rlink, .qcrumbs a[data-nav], a.qback, #qCrumb a, #tnRecent [data-rq]:not([aria-current])';
const onQuoteNow=()=>!["page-quotes","page-home","page-create","page-order"].some(c=>document.body.classList.contains(c));
const mustAsk=()=>P.on&&onQuoteNow()&&typeof S!=="undefined"&&!!S.dirty;
addEventListener("click",ev=>{ const a=ev.target.closest?.(LEAVES); if(!a||!mustAsk()) return;
  ev.preventDefault(); ev.stopImmediatePropagation();
  const rec=q("#tnRecent"), from=rec&&rec.contains(a)?q("#tnRecentB"):a;
  if(rec&&!rec.hidden){ rec.hidden=true; q("#tnRecentB")?.setAttribute("aria-expanded","false"); }
  guard(()=>a.click(),from); },true);
window.qomLeaveGuard={needed:mustAsk,ask:guard};
addEventListener("beforeunload",ev=>{ const onQuote=!["page-quotes","page-home","page-create","page-order"].some(c=>document.body.classList.contains(c));
  if(P.on&&onQuote&&typeof S!=="undefined"&&S.dirty){ ev.preventDefault(); ev.returnValue=""; } });

/* ---------- new quote: one short step (Quotes list → Create new) ---------- */
const nc=document.createElement("section"); nc.id="ncPage"; nc.setAttribute("aria-labelledby","ncT"); q("#quotesPage").after(nc);
/* Customer first (Sam, Nov 25, checked against sp-fe's essential-quote component and savePartialMetod):
   the create request sends only the customer, Order Subtype, RDD, Est. Conv. Date, expiry and at-no-charge, so Project and Primary
   Specifier Contact aren't asked for here (Before you send asks for them). Order Type follows the customer's warehouse
   (USR/UKR Residential, USC/UKC Commercial), as production fills and locks it, so it shows in the customer summary, not as a field.
   Subtype is always that country's Domestic or Export, with nothing preset (a wrong pick changes tax; ask Kelli before presetting).
   RDD: today before 3pm ET, tomorrow from 3pm (sp-fe's RushWindowService, QOM-2381; Dec 3 code check: the 3-business-day floor is gone),
   at most 5 years out. Est. Conv. Date: today or later and on or before the RDD, which the hint now says. Customers are made up.
   SC feedback (Dec 1, Leslie Petty and Annie Walsh) adds three fields and reorders the dates: Specifier, a search over firms and their
   contacts that shows city and state (one firm can have several offices: "I need to pick the one in Deer Valley, not in Denver");
   Project name / quote description (Leslie: keep "project name" in the label so it matters once projects are on); Pipeline status
   (Predictable unless changed); and Est. Conv. Date before the Requested Delivery Date (a quote converts before it's delivered).
   This reverses the Nov 25 call to leave Specifier off: the create request still sends only the fields above, so the build would save
   Specifier, description and status right after create (a question for Pauline). Customer and Order Subtype stay: M3 needs both.
   Specifier is optional (Sam, Dec 3, from a code check): the code only needs it before Send to client or Convert, it must already be a
   contact on that firm in M3, and a walk-in may have no designer. Left empty, Before you send asks for the Primary Specifier Contact. */
const NC_CUST=[
  {id:"10000418",name:"QUALITY FINISHES",wh:"USR",city:"New York, NY",sc:"Samantha Havas"},
  {id:"10000389",name:"QUALITY BUILDERS CO",wh:"USR",city:"Dallas, TX",sc:"Jordan Lee"},
  {id:"10000522",name:"HARBOR LANE INTERIORS",wh:"USR",city:"Boston, MA",sc:"Samantha Havas"},
  {id:"10000604",name:"BELLWETHER HOMES",wh:"USR",city:"Greenwich, CT",sc:"Casey Morgan"},
  {id:"10000731",name:"MERIDIAN HOTEL GROUP",wh:"USC",city:"Chicago, IL",sc:"Casey Morgan"},
  {id:"10000845",name:"NORTHFIELD DEVELOPMENT",wh:"USC",city:"Atlanta, GA",sc:"Samantha Havas"},
  {id:"20000114",name:"ASHWORTH & REID",wh:"UKR",city:"London",sc:"Samantha Havas"},
  {id:"20000267",name:"KENSINGTON RESIDENCES",wh:"UKC",city:"London",sc:"Jordan Lee"},
  /* one company, an account per office (Leslie Petty, Dec 1: her real example has 7 across the US, and she must pick the right one) */
  {id:"10000912",name:"SUMMIT RIDGE PARTNERS",wh:"USC",city:"Denver, CO",sc:"Casey Morgan"},
  {id:"10000913",name:"SUMMIT RIDGE PARTNERS",wh:"USC",city:"Park City, UT",sc:"Casey Morgan"},
  {id:"10000917",name:"SUMMIT RIDGE PARTNERS",wh:"USC",city:"Vail, CO",sc:"Jordan Lee"},
  {id:"10000921",name:"SUMMIT RIDGE PARTNERS",wh:"USC",city:"Scottsdale, AZ",sc:"Samantha Havas"}];
/* specifiers: made-up firms and contacts (the same firms as the Quotes list's mock); Hollis & Vane has three offices */
const NC_SPEC=[
  {firm:"Whitfield Design Studio",name:"Dana Whitfield",city:"New York, NY"},
  {firm:"Hollis & Vane Architects",name:"Marcus Hollis",city:"Boston, MA"},
  {firm:"Hollis & Vane Architects",name:"Erin Vane",city:"Denver, CO"},
  {firm:"Hollis & Vane Architects",name:"Theo Park",city:"Park City, UT"},
  {firm:"Juniper House Design",name:"Priya Raman",city:"Greenwich, CT"},
  {firm:"Larkspur Interiors",name:"Ana Lark",city:"Chicago, IL"},
  {firm:"North Fork Interiors",name:"Elena Brandt",city:"Southold, NY"},
  {firm:"Studio Calder",name:"Jonah Calder",city:"Los Angeles, CA"},
  {firm:"Ashby Lane Design",name:"Ruth Ashby",city:"Atlanta, GA"},
  {firm:"Meridian Architecture",name:"Theo Mendes",city:"Dallas, TX"},
  {firm:"Bellwood Interiors",name:"Claire Bellwood",city:"Houston, TX"},
  {firm:"Okafor Mills Studio",name:"Ada Okafor",city:"Washington, DC"},
  {firm:"Greystone Design Group",name:"Victor Hale",city:"Denver, CO"},
  {firm:"Linden & Rowe",name:"Sasha Rowe",city:"London"}];
const NC_STAT=["Predictable (>95%)","Feasible (75% - 95%)","Possible (<75%)","Lead","On Hold"]; /* sp-fe PROJECT_STATUS, less Duplicate and the Lost reasons, which don't fit a new quote */
/* Associated parties (SC call, Dec 8): the SC wants the homeowner, a second architect or designer and the contractor captured while
   setting up the quote, each with an M3 client account (so a homeowner can be found years later by account, not by a common name or
   a building's address), and the delivery address and contacts picked from them rather than typed again. Made-up accounts; address
   line 2 holds the apartment or unit, as production's New Client wizard does ("Optional, e.g. Apt 23E"). */
const NC_PARTY=[
  {id:"30011842",name:"ELLERY MARSH",kind:"Homeowner",a1:"40 Example Park West",a2:"Apt 10B",city:"New York, NY 10023",who:"Ellery Marsh",ct:[{n:"Ellery Marsh",r:"Homeowner",e:"ellery.marsh@example.com"}]},
  {id:"30011907",name:"PRIYA CALLOWAY",kind:"Homeowner",a1:"484 Harbor Lane",a2:"",city:"Marblehead, MA 01945",who:"Priya Calloway",ct:[{n:"Priya Calloway",r:"Homeowner",e:""}]},
  {id:"30012033",name:"JONAH WHITCOMBE",kind:"Homeowner",a1:"12 Linden Court",a2:"Unit 3",city:"Greenwich, CT 06830",who:"Jonah Whitcombe",ct:[{n:"Jonah Whitcombe",r:"Homeowner",e:"jonah.w@example.com"}]},
  {id:"30012118",name:"ROSALIND ABERNATHY",kind:"Homeowner",a1:"220 Example Avenue",a2:"Apt 4C",city:"Chicago, IL 60611",who:"Rosalind Abernathy",ct:[{n:"Rosalind Abernathy",r:"Homeowner",e:""}]},
  {id:"10002210",name:"HIGHGATE BUILDERS",kind:"Contractor",a1:"75 Mill Road",a2:"",city:"Yonkers, NY 10701",who:"Sam Ortega",ct:[{n:"Sam Ortega",r:"Project manager",e:"sam.ortega@example.com"},{n:"Lena Brook",r:"Accounts payable",e:"ap@example.com"}]},
  {id:"10002246",name:"BROOKLINE RENOVATION CO",kind:"Contractor",a1:"9 Station Street",a2:"Suite 200",city:"Brookline, MA 02445",who:"Dee Halvorsen",ct:[{n:"Dee Halvorsen",r:"Owner",e:"dee@example.com"}]},
  {id:"10002291",name:"FENWICK & STRAND",kind:"Contractor",a1:"310 Example Boulevard",a2:"",city:"Stamford, CT 06901",who:"Gil Fenwick",ct:[{n:"Gil Fenwick",r:"Owner",e:"gil@example.com"},{n:"Nora Strand",r:"Accounts payable",e:"nora.strand@example.com"}]},
  {id:"10001433",name:"HOLLIS & VANE ARCHITECTS",kind:"Architect",a1:"1 Example Square",a2:"Floor 5",city:"Boston, MA 02110",who:"Marcus Hollis",ct:[{n:"Marcus Hollis",r:"Principal",e:"marcus@example.com"}]},
  {id:"10001478",name:"MERIDIAN ARCHITECTURE",kind:"Architect",a1:"500 Commerce Street",a2:"",city:"Dallas, TX 75202",who:"Theo Mendes",ct:[{n:"Theo Mendes",r:"Principal",e:"theo@example.com"}]},
  {id:"10001502",name:"STUDIO CALDER",kind:"Designer",a1:"88 Example Way",a2:"",city:"Los Angeles, CA 90012",who:"Jonah Calder",ct:[{n:"Jonah Calder",r:"Principal",e:"jonah@example.com"}]}];
/* the three slots: key, label, the kinds that sort first, its address's name, its hint; they save as Associated Party 2, 3 and 4 */
/* the customer's own addresses and contacts (made up, from its id): production's delivery-address picker lists the customer's addresses
   first, then each associated party's, then the payer's saved delivery addresses (sp-fe buildCustomerWithAllAddresses), and the Delivery
   and Payer contacts are people on the customer's and the payer's accounts (ContactSelectionComponent) */
const NC_MADE=[]; /* clients created in this visit, for Details after the form closes */
const NC_FN=["Avery Cole","Jordan Pike","Morgan Shaw","Riley Hart","Casey Lund","Quinn Avery","Drew Patel","Taylor Ross"];
function ncCustAt(c){ const n=+c.id, st=["Example Street","Market Street","Commerce Way","Harbor Road"][n%4], uk=c.wh.startsWith("UK");
  const a=[{n:"Main address",a1:`${n%900+12} ${st}`,a2:"",city:uk?`${c.city} EC1A 1AA`:`${c.city} ${({NY:"100",MA:"021",TX:"752",CT:"068",IL:"606",GA:"303",CO:"802",UT:"840",AZ:"852"}[c.city.slice(-2)]||"100")+String(n%100).padStart(2,"0")}`}];
  /* the mock quote's customer keeps v2's two addresses on file, so New quote, Details and the cover sheet agree */
  if(c.id==="10000418") a.splice(0,1,{n:"Main address",a1:"12 Sample Street",a2:"",city:"Anytown, MA 01000"},{n:"Warehouse",a1:"QUALITY FINISHES warehouse, 400 Example Avenue",a2:"",city:"Anytown, MA 01002"});
  if(c.wh.endsWith("C")) a.push({n:"Receiving dock",a1:`${n%700+200} Example Industrial Park`,a2:"Dock 4",city:a[0].city});
  const ct=[0,1].map(i=>{ const nm=NC_FN[(n+i*3)%NC_FN.length]; return {n:nm,r:i?"Accounts payable":"Purchasing",e:nm.toLowerCase().replace(" ",".")+"@example.com"}; });
  return {...c,addrs:a,ct,who:c.name}; }
const NC_SLOTS=[["own","Homeowner",["Homeowner"],"Homeowner's address","The client whose home it is. An account makes the order easy to find later."],
  ["arch","Architect or designer",["Architect","Designer"],"Architect's or designer's office","Another architect or designer on the job, besides the specifier."],
  ["gc","Contractor",["Contractor"],"Contractor's address","Who's building it. Often the one who buys."],
  /* up to two more architects or designers (Aliza, Dec 16 UAT: often an architect and an interior designer, besides the specifier);
     shown one at a time by "+ Add another architect or designer", saved as Associated Party 5 and 6, the last two slots */
  ["arch2","Another architect or designer",["Architect","Designer"],"Architect's or designer's office","Another architect or designer on the job."],
  ["arch3","Another architect or designer",["Architect","Designer"],"Architect's or designer's office","Another architect or designer on the job."]];
const NC_SVC=["Standard Shipping (S01)","Expedited Shipping (S02)","White Glove Delivery (S05)"];
const NC_PROJ=["Harbor house · PRJ-24102","Lakeside spa · PRJ-24117","Henry bar and club house · PRJ-23988"]; /* M3 projects, made up */
const ncType=c=>c.wh.endsWith("C")?"Commercial":"Residential", ncCountry=c=>c.wh.startsWith("US")?"US":"UK";
const ncD=d=>{ const x=new Date(d); x.setHours(0,0,0,0); return x; };
const ncIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const ncLong=d=>d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
/* earliest RDD as production's rush window: today, or tomorrow at or after 3pm ET */
const ncAfterCutoff=()=>+new Intl.DateTimeFormat("en-US",{timeZone:"America/New_York",hour:"numeric",hour12:false}).format(new Date())%24>=15;
function ncMinRdd(){ const d=ncD(new Date()); if(ncAfterCutoff()) d.setDate(d.getDate()+1); return d; }
function ncMaxRdd(){ const d=ncD(new Date()); d.setFullYear(d.getFullYear()+5); return d; }
function ncExpiry(c){ const d=ncD(new Date()); if(ncType(c)==="Commercial") d.setMonth(d.getMonth()+18); else d.setDate(d.getDate()+30); return d; }
let NC={};
const ncCom=()=>{ const c=q("#qlxCom"); return !c||c.checked; };
function ncMatches(t){ const w=t.toLowerCase().split(/\s+/).filter(Boolean); if(!w.length) return [];
  return NC_CUST.filter(c=>(ncCom()||ncType(c)==="Residential")&&w.every(x=>`${c.id} ${c.name} ${c.city} ${c.wh}`.toLowerCase().split(/[\s,&]+/).some(p=>p.startsWith(x)))).slice(0,8); }
function ncSMatches(t){ const w=t.toLowerCase().split(/\s+/).filter(Boolean); if(!w.length) return [];
  return NC_SPEC.filter(s=>w.every(x=>`${s.firm} ${s.name} ${s.city}`.toLowerCase().split(/[\s,&]+/).some(p=>p.startsWith(x)))).slice(0,8); }
/* errors in the order the fields appear, so Create focuses the first one */
function ncErrors(){ const e={}, c=NC.cust, today=ncD(new Date());
  if(!c) e.cust="Pick a customer";
  if(!NC.sub) e.sub=c?"Choose "+ncCountry(c)+" Domestic or "+ncCountry(c)+" Export":"Pick a customer first, then choose Domestic or Export";
  if(!NC.spec&&(NC.squery||"").trim()) e.spec="Pick a specifier from the list, or clear the box"; /* optional, but typed text that matches nothing picked isn't dropped silently */
  if(!NC.desc.trim()) e.desc="Add a project name or quote description";
  const r=NC.rdd?ncD(NC.rdd+"T00:00"):null, v=NC.conv?ncD(NC.conv+"T00:00"):null;
  if(!v) e.conv="Add an estimated conversion date"; else if(v<today) e.conv="Pick today or later"; else if(r&&v>r) e.conv="Pick a date on or before the Requested Delivery Date ("+ncLong(r)+")";
  if(!r) e.rdd="Add a requested delivery date"; else if(r<ncMinRdd()) e.rdd=ncAfterCutoff()?"Pick "+ncLong(ncMinRdd())+" or later: orders entered after 3pm ET can't be requested for today":"Pick today or later"; else if(r>ncMaxRdd()) e.rdd="Pick a date within 5 years";
  return e; }
/* required mark, as v2's quote-tab forms (" *" after the label); screen readers get aria-required instead */
const NC_REQ='<span aria-hidden="true"> *</span>';
const ncErr=(k,e)=>NC.tried&&e[k]?`<span class="ncerr" id="nc-${k}-err"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>${e[k]}</span>`:"";
const ncDesc=(k,e,hint)=>[hint?`nc-${k}-hint`:"",NC.tried&&e[k]?`nc-${k}-err`:""].filter(Boolean).join(" ");
/* step 1's hints are an info icon beside the label, not a caption under the field (Sam, Dec 9: a caption and a red error stacked
   up under a field). The icon is Details' .pf-i (PI.info) made a button, with v2's .dtw/.dtip tooltip (New finish's label row), which
   opens above on hover or keyboard focus. The hint keeps its nc-<k>-hint id, so the input's aria-describedby still reads it and the
   button ("About <label>") is described by the same text; the amber customer warning and the red errors stay under their fields */
const ncInfo=(k,l,hint)=>`<span class="dtw ncinfo"><button type="button" class="pf-i dinfo" aria-label="About ${e_(l)}" aria-describedby="nc-${k}-hint">${PI.info}</button><span class="dtip" id="nc-${k}-hint" role="tooltip">${hint}</span></span>`;
const ncLab=(k,l,req,hint,lid)=>`<div class="pf-l${hint?" nchl":""}"><label for="nc-${k}"${lid?` id="nc-${k}-l"`:""}>${l}${req?NC_REQ:""}</label>${hint?ncInfo(k,l,hint):""}</div>`;
/* the sold-to is fixed once the quote exists (Annie, Dec 1: you often don't know who's buying when you quote), so say so before Create,
   in amber with an icon (a risk, never colour alone; Sam, Dec 3), in both states, since Change still works until then */
const NC_WSVG=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>`;
const NC_CWARN=`<span class="ncwarn" id="nc-cust-warn">${NC_WSVG}Pick who's buying: the customer can't be changed once the quote is created.</span>`;
function ncCustHtml(e){ const c=NC.cust, bad=NC.tried&&e.cust;
  if(c) return `<div class="pf-l"><label for="nc-cust">Customer${NC_REQ}</label></div>
    <div class="pf-box ncpicked"><input id="nc-cust" value="${e_(c.id+" – "+c.name)}" readonly aria-readonly="true" aria-describedby="nc-sum nc-cust-warn"><button type="button" class="ncchg" id="ncChg">Change</button></div>
    <div class="ncsum" id="nc-sum"><span>Order type <b>${ncType(c)}</b></span><span>Warehouse <b>${c.wh}</b></span><span>${e_(c.city)}</span><span>Sales consultant <b>${e_(c.sc)}</b></span></div>
    ${NC_CWARN}`;
  return `<div class="pf-l"><label for="nc-cust" id="nc-cust-l">Customer${NC_REQ}</label></div>
    <div class="ncwrap"><div class="pf-box nccombo${bad?" bad":""}">${IC.search}<input id="nc-cust" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ncList" autocomplete="off" placeholder="Search by name, number or city" value="${e_(NC.query)}" aria-required="true" aria-invalid="${!!bad}" aria-describedby="${ncDesc("cust",e,0)} nc-cust-warn"></div><ul class="nclist" id="ncList" role="listbox" aria-labelledby="nc-cust-l" hidden></ul></div>
    ${NC_CWARN}${ncErr("cust",e)}`; }
function ncSubHtml(e){ const c=NC.cust, opts=c?[ncCountry(c)+" Domestic",ncCountry(c)+" Export"]:["Domestic","Export"], bad=NC.tried&&e.sub;
  return `<fieldset class="ncfs"${c?"":" disabled"}${bad?` aria-describedby="${ncDesc("sub",e,0)}"`:""}><legend>Order Subtype${NC_REQ}</legend>
    <div class="ncseg${bad?" bad":""}" role="radiogroup" aria-required="true">${opts.map(o=>`<label><input type="radio" name="ncsub" value="${o}"${NC.sub===o?" checked":""}${bad?' aria-invalid="true"':""}><span>${o}</span></label>`).join("")}</div>
    ${ncErr("sub",e)}</fieldset>`; }
function ncDateHtml(k,l,hint,min,max,e){ const bad=NC.tried&&e[k];
  return `<div class="pf">${ncLab(k,l,1,hint)}<div class="pf-box${bad?" bad":""}"><input type="date" id="nc-${k}" value="${NC[k]}" min="${ncIso(min)}"${max?` max="${ncIso(max)}"`:""} required aria-invalid="${!!bad}" aria-describedby="${ncDesc(k,e,1)}"></div>${ncErr(k,e)}</div>`; }
/* specifier combobox: firm, contact, and city so offices of one firm can be told apart */
function ncSpecHtml(e){ const s=NC.spec, bad=NC.tried&&e.spec;
  if(s) return `<div class="pf-l"><label for="nc-spec">Specifier</label></div>
    <div class="pf-box ncpicked"><input id="nc-spec" value="${e_(s.firm+" – "+s.name)}" readonly aria-readonly="true" aria-describedby="nc-ssum"><button type="button" class="ncchg" id="ncSChg">Change</button></div>
    <div class="ncsum" id="nc-ssum"><span>${e_(s.city)}</span></div>`;
  return `${ncLab("spec","Specifier",0,"The designer or architect. Saved as the Primary Specifier Contact, needed before you send.",1)}
    <div class="ncwrap"><div class="pf-box nccombo${bad?" bad":""}">${IC.search}<input id="nc-spec" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="ncSList" autocomplete="off" placeholder="Search by firm, contact or city" value="${e_(NC.squery)}" aria-invalid="${!!bad}" aria-describedby="${ncDesc("spec",e,1)}"></div><ul class="nclist" id="ncSList" role="listbox" aria-labelledby="nc-spec-l" hidden></ul></div>
    ${ncErr("spec",e)}`; }
function ncDescHtml(e){ const bad=NC.tried&&e.desc;
  return `<div class="pf">${ncLab("desc","Project name / quote description",1,"How you'll find it in Quotes &amp; orders.")}<div class="pf-box${bad?" bad":""}"><input id="nc-desc" value="${e_(NC.desc)}" autocomplete="off" placeholder="Like Smith residence or 1240 Lakeshore Drive" aria-required="true" aria-invalid="${!!bad}" aria-describedby="${ncDesc("desc",e,1)}"></div>${ncErr("desc",e)}</div>`; }
/* Pipeline status picker, with the Sales Portal's pipeline dots (Sam, Dec 3), the same dots as the Quotes list (.qlxpipe in
   quotes-list.css). A native select can't colour its options, so it's a select-only combobox: the button shows the current status's
   dot, name and likelihood, and the list (the customer search's .nclist) a dot on every option and a check on the current one.
   Arrow keys, Home, End or a first letter move; Enter or Space pick; Esc or Tab close without picking (in Quick view a pick saves).
   Focus stays on the button. Shared by New quote and Quick view (quotes-list.js, through window.qomPipe). Keys are taken at the
   document's capture phase, so Quick view's own arrows (next quote) and Esc (close the panel) don't fire while the list is in use. */
const PIPE_DOT={Predictable:"pr",Feasible:"fe",Possible:"po",Lead:"le","On Hold":"oh",Duplicate:"du",Lost:"lo","Crossover Order":"xo"};
const PIPE_LIK={Predictable:">95%",Feasible:"75–95%",Possible:"<75%"}; /* as the Quotes list writes them */
const ppLabel=v=>`<span class="qlxpipe ${PIPE_DOT[v]||""}"><i aria-hidden="true"></i>${e_(v)}</span>${PIPE_LIK[v]?`<small>${e_(PIPE_LIK[v])}</small>`:""}`;
const PP_CHECK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
const PP={}; /* button id -> {opts: status names, cur, act, pick(name)} */
/* the button (opts are status names; pick runs only when the status changes) and its list, which goes in the same positioned box */
function ppButton(id,{opts,cur,pick,label,attrs}){ PP[id]={opts,cur,act:0,pick};
  return `<button type="button" id="${id}" class="ppb" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}-list" aria-labelledby="${label} ${id}"${attrs||""}>${ppLabel(cur)}</button>`; }
const ppList=(id,label)=>`<ul class="nclist pplist" id="${id}-list" role="listbox" aria-labelledby="${label}" hidden></ul>`;
const ppEl=id=>[document.getElementById(id),document.getElementById(id+"-list")];
const ppCur=id=>Math.max(0,PP[id].opts.indexOf(PP[id].cur));
const ppFind=(id,ch,from)=>{ const o=PP[id].opts; ch=ch.toLowerCase(); for(let d=1;d<=o.length;d++){ const j=(from+d)%o.length; if(o[j].toLowerCase().startsWith(ch)) return j; } return -1; };
function ppOpen(id,i){ const p=PP[id], [b,ul]=ppEl(id); if(!p||!b||!ul) return; p.act=Math.max(0,Math.min(p.opts.length-1,i));
  ul.innerHTML=p.opts.map((v,k)=>`<li role="option" id="${id}-o${k}" data-ppo="${k}" aria-selected="${k===p.act}"${v===p.cur?' class="cur"':""}>${ppLabel(v)}${PP_CHECK}</li>`).join("");
  ul.hidden=false; b.setAttribute("aria-expanded","true"); b.setAttribute("aria-activedescendant",id+"-o"+p.act); document.getElementById(id+"-o"+p.act)?.scrollIntoView({block:"nearest"}); }
function ppClose(id){ const [b,ul]=ppEl(id); if(ul) ul.hidden=true; if(b){ b.setAttribute("aria-expanded","false"); b.removeAttribute("aria-activedescendant"); } }
function ppPick(id,i){ const p=PP[id], v=p&&p.opts[i]; if(v==null) return; ppClose(id); if(v===p.cur) return;
  p.cur=v; const [b]=ppEl(id); if(b) b.innerHTML=ppLabel(v); p.pick(v); }
document.addEventListener("click",ev=>{ const b=ev.target.closest?.(".ppb"); if(!b||!PP[b.id]) return; if(ppEl(b.id)[1]?.hidden) ppOpen(b.id,ppCur(b.id)); else ppClose(b.id); },true);
document.addEventListener("keydown",ev=>{ const b=ev.target; if(!b.classList?.contains("ppb")||!PP[b.id]) return;
  const id=b.id, p=PP[id], n=p.opts.length, k=ev.key, open=!ppEl(id)[1]?.hidden, take=()=>{ ev.preventDefault(); ev.stopPropagation(); };
  const letter=k.length===1&&/\S/.test(k)&&!ev.metaKey&&!ev.ctrlKey&&!ev.altKey;
  if(!open){ if(["ArrowDown","ArrowUp","Enter"," "].includes(k)){ take(); ppOpen(id,ppCur(id)); }
    else if(k==="Home"||k==="End"){ take(); ppOpen(id,k==="Home"?0:n-1); }
    else if(letter){ const j=ppFind(id,k,ppCur(id)); if(j>=0){ take(); ppOpen(id,j); } }
    return; }
  if(k==="ArrowDown"||k==="ArrowUp"){ take(); ppOpen(id,p.act+(k==="ArrowDown"?1:-1)); }
  else if(k==="Home"||k==="End"){ take(); ppOpen(id,k==="Home"?0:n-1); }
  else if(k==="Enter"||k===" "){ take(); ppPick(id,p.act); }
  else if(k==="Escape"){ take(); ppClose(id); }
  else if(k==="Tab") ppClose(id);
  else if(letter){ const j=ppFind(id,k,p.act); take(); if(j>=0) ppOpen(id,j); } },true);
document.addEventListener("mousedown",ev=>{ const o=ev.target.closest?.("[data-ppo]"), ul=o&&o.closest(".pplist"); if(!ul) return; ev.preventDefault(); ppPick(ul.id.slice(0,-5),+o.dataset.ppo); },true);
document.addEventListener("focusout",ev=>{ if(ev.target.classList?.contains("ppb")) ppClose(ev.target.id); },true);
window.qomPipe={button:ppButton,list:ppList};
/* New quote's Pipeline status: NC_STAT keeps production's wording ("Feasible (75% - 95%)") as the saved value */
const ncStatName=s=>s.replace(/ \(.*\)$/,"");
function ncStatHtml(){ return `<div class="pf ncstat"><div class="pf-l"><label id="nc-stat-l" for="nc-stat">Pipeline status${NC_REQ}</label></div>
  <div class="ncwrap"><div class="pf-box ncstatbox">${ppButton("nc-stat",{opts:NC_STAT.map(ncStatName),cur:ncStatName(NC.stat),pick:v=>{ NC.stat=NC_STAT.find(s=>ncStatName(s)===v); },label:"nc-stat-l",attrs:' aria-required="true"'})}<span class="pf-caret" aria-hidden="true"></span></div>${ppList("nc-stat","nc-stat-l")}</div>
</div>`; }
/* step 2's one-line version (Sam, Dec 8, so both steps fit at 1440x900); the note about Payer, Cost Center and the expiry is its tooltip */
function ncDefLine(){ const c=NC.cust; return `<div title="Cost Center comes from your showroom once the quote is created. You can change these later in Details, and the expiry can be extended."><b>Filled in for you:</b> Responsible <b>Samantha Havas (you)</b> · Expires <b>${c?ncLong(ncExpiry(c)):"in 30 days"}</b> · Cost Center from your showroom</div>${ncScLine()}`; }
/* sales consultants under Filled in for you (Sam, Dec 9): you, plus up to two more, as Header Information allows three; saved as Sales
   Consultant 2 and 3 in Details. The only field production's tabs have that the form didn't, besides accessorial terms, parties 5 and 6
   and project element, which stay in Details */
const NC_SCS=["Jordan Lee","Casey Morgan","Riley Chen","Taylor Brooks","Morgan Patel","Jamie Ortiz","Sam Okafor"]; /* the Quotes list's other consultants (QL's SCS, which is closed over) */
function ncScLine(){ const free=NC_SCS.filter(n=>!NC.scs.includes(n));
  const more=NC.scs.map(n=>` · <b>${e_(n)}</b><button type="button" class="ncscrm" data-ncscrm="${e_(n)}" aria-label="Remove ${e_(n)}">×</button>`).join("");
  const add=NC.scs.length>=2?"":NC.scPick
    ?` · <select id="nc-scadd" class="ncscsel" aria-label="Add a sales consultant"><option value="" selected disabled>Choose a consultant</option>${free.map(n=>`<option>${e_(n)}</option>`).join("")}</select>`
    :` · <button type="button" class="nclink" data-ncscadd>+ Add a consultant</button>`;
  return `<div>Sales consultant${NC.scs.length?"s":""} <b>Samantha Havas (you)</b>${more}${add}</div>`; }
function ncDefHtml(){ const c=NC.cust;
  return `<div><b>Filled in for you:</b> Responsible <b>Samantha Havas (you)</b> · Expires <b>${c?ncLong(ncExpiry(c)):"in 30 days, or 18 months if Commercial"}</b></div>
    <div class="ncnote">Payer comes from the customer in M3, and Cost Center from your showroom, once the quote is created. You can change these later in Details, and the expiry can be extended.</div>`; }
/* ---------- section 2: needed before you send (Sam, Dec 8, from an SC call) ----------
   The SC: once you can add products "no one's gonna go back", so everything needed should be on the first page; and setting up a quote
   can take half an hour, partly from typing the same people into Header, Shipping and Associations. So the form has two parts: what M3
   needs to create the quote (required, as before) and what's needed before sending, on the same page, open, optional now, with a count.
   Whatever's left shows in Before you send on the new quote. The parties feed the delivery address and contacts as choices, never filled
   in unseen (Annie, Dec 8: don't copy the Payer contact into the Delivery contact). */
const ncAddr=p=>[p.a1,p.a2,p.city].filter(Boolean).join(", ");
const ncPLabel=p=>p.kind==="Homeowner"||p.who.toUpperCase()===p.name?`${p.who} · #${p.id}`:`${p.who} · ${p.name} · #${p.id}`;
const ncSlot=k=>NC_SLOTS.find(x=>x[0]===k);
function ncPMatches(k,t){ const w=t.toLowerCase().split(/\s+/).filter(Boolean); if(!w.length) return [];
  const all=[...NC.made,...NC_PARTY].filter(p=>w.every(x=>`${p.id} ${p.name} ${p.who} ${p.a1} ${p.city}`.toLowerCase().split(/[\s,&]+/).some(s=>s.startsWith(x))));
  const kk=ncSlot(k)[2]; return [...all.filter(p=>kk.includes(p.kind)),...all.filter(p=>!kk.includes(p.kind))].slice(0,6); }
/* the accounts on the job: the customer, then each picked party ([key, heading, account]) */
function ncAccts(){ const o=[]; if(NC.cust) o.push(["cust","Customer",ncCustAt(NC.cust)]);
  NC_SLOTS.forEach(([k,l])=>{ const p=NC.pt[k].v; if(p) o.push([k,l,p]); }); return o; }
const ncPayer=()=>{ const a=ncAccts().find(x=>x[0]===NC.payer); return a?a[2]:NC.cust?ncCustAt(NC.cust):null; };
/* delivery addresses, as production lists them: the customer's, then each party's (one per party here), the payer's among them */
function ncAddrGroups(){ return ncAccts().map(([k,l,p])=>[`${l} · ${p.who===p.name?p.name:p.who+" · "+p.name} · #${p.id}`,
  k==="cust"?p.addrs.map((a,i)=>["c"+i,`${a.n} · ${a.a1}`]):[[k,[p.a1,p.a2].filter(Boolean).join(", ")]]]); }
function ncAddrText(v){ if(!v) return ""; if(v[0]==="c"&&NC.cust){ const a=ncCustAt(NC.cust).addrs[+v.slice(1)]; return a?ncAddr(a):""; }
  const p=NC.pt[v]?.v; return p?ncAddr(p):""; }
/* the line under Delivery address says whose address it is, with the account number (SC call, Dec 8: the homeowner's account number
   should go with the delivery address, as it did in JDE, so the order can be found by it years later) */
function ncAddrOwner(v){ const a=ncAccts().find(([k])=>v[0]==="c"?k==="cust":k===v); return a?`${a[2].name} · #${a[2].id}`:""; }
function ncAddrHint(v){ const t=ncAddrText(v), o=ncAddrOwner(v); return o?`${t} · ${o}`:t; }
/* an account with one contact person fills its contact in (SC call, Dec 8: the homeowner's account should populate the delivery
   side, not be typed again): the Delivery contact from the address's account, the Payer contact from the payer's, only while the
   field is empty, so a picked contact is never replaced. The customer's two contacts aren't guessed between. */
function ncPrefill(){ const one=p=>p?.ct?.length===1?`${p.ct[0].n} · ${p.name}`:"";
  if(NC.addr&&NC.addr[0]!=="c"&&!NC.shipto) NC.shipto=one(NC.pt[NC.addr]?.v);
  const py=ncPayer(); if(py&&NC.payer!=="cust"&&!NC.billto) NC.billto=one(py); }
/* contacts are people on an account ("Name · ACCOUNT"); the payer's account first for the Payer contact, the customer's for the Delivery
   contact, as production's pickers start there. An account with no contact person (often a homeowner: the SC rarely has a phone or
   email) shows that, and can't be picked. */
function ncCtGroups(first){ const a=ncAccts(), f=a.findIndex(x=>x[2].id===first?.id); if(f>0) a.unshift(a.splice(f,1)[0]);
  return a.map(([k,l,p])=>[`${l} · ${p.name} · #${p.id}`,p.ct?.length?p.ct.map(c=>[`${c.n} · ${p.name}`,`${c.n} · ${c.r}${c.e?"":" · no email yet"}`]):[["","No contact person on this account",1]]]); }
/* a party, the delivery address, the payer or a contact can't point at someone who's no longer picked */
function ncTidy(){ const ok=new Set(ncCtGroups().flatMap(g=>g[1].map(o=>o[0])));
  ["shipto","billto"].forEach(k=>{ if(NC[k]&&!ok.has(NC[k])) NC[k]=""; });
  if(NC.addr&&!ncAddrText(NC.addr)) NC.addr=""; if(NC.payer!=="cust"&&!NC.pt[NC.payer]?.v) NC.payer="cust"; }
function ncSendCount(){ const it=[NC.addr,NC.shipto,NC.billto,NC.svc]; return [it.filter(Boolean).length,it.length]; }
/* step 2 fits on one screen (Sam, Dec 8): the people sit two to a row, each a 36px field with its label and, unpicked, "+ Create client"
   on the label's row; a picked one shows its kind and address on one line under it. The slot hints are read to screen readers only. */
const ncLabRow=(id,l,extra)=>`<div class="pf-l ncl2"><label for="${id}" id="${id}-l">${l}</label>${extra||""}</div>`;
function ncPartyHtml([k,l,,,hint]){ const s=NC.pt[k];
  if(s.v){ const p=s.v; return `<div class="pf nccust">${ncLabRow("nc-p-"+k,l)}
    <div class="pf-box ncpicked"><input id="nc-p-${k}" value="${e_(ncPLabel(p))}" readonly aria-readonly="true" aria-describedby="nc-p-${k}-sum"><button type="button" class="ncchg" data-ncpchg="${k}">Change</button></div>
    <span class="pf-hint ncone" id="nc-p-${k}-sum">${p.isNew?"New client · ":""}${e_(ncAddr(p))}</span></div>`; }
  return `<div class="pf nccust">${ncLabRow("nc-p-"+k,l,`<button type="button" class="nclink" data-nccreate="${k}" aria-label="Create client as the ${l.toLowerCase()}">+ Create client</button>`)}
    <div class="ncwrap"><div class="pf-box nccombo">${IC.search}<input id="nc-p-${k}" data-ncp="${k}" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="nc-p-${k}-list" autocomplete="off" placeholder="Search clients" value="${e_(s.q)}" aria-describedby="nc-p-${k}-hint"></div><ul class="nclist" id="nc-p-${k}-list" role="listbox" aria-labelledby="nc-p-${k}-l" hidden></ul></div>
    <span class="sr" id="nc-p-${k}-hint">${hint}</span></div>`; }
function ncSelHtml(id,l,key,opts,hint,ph,extra){ return `<div class="pf">${ncLabRow(id,l,extra)}<div class="pf-box ncsel"><select id="${id}" data-ncf="${key}"${hint?` aria-describedby="${id}-hint"`:""}${NC[key]?"":' class="ph"'}><option value="">${ph}</option>${opts.map(([v,t])=>`<option value="${e_(v)}"${NC[key]===v?" selected":""}>${e_(t)}</option>`).join("")}</select><span class="pf-caret" aria-hidden="true"></span></div>${hint?`<span class="pf-hint ncone" id="${id}-hint" title="${e_(hint)}">${e_(hint)}</span>`:""}</div>`; }
function ncSelG(id,l,key,groups,hint,ph,extra){ return `<div class="pf">${ncLabRow(id,l,extra)}<div class="pf-box ncsel"><select id="${id}" data-ncf="${key}"${hint?` aria-describedby="${id}-hint"`:""}${NC[key]?"":' class="ph"'}><option value="">${ph}</option>${groups.map(([g,os])=>`<optgroup label="${e_(g)}">${os.map(([v,t,dis])=>`<option value="${e_(v)}"${dis?" disabled":""}${!dis&&NC[key]===v?" selected":""}>${e_(t)}</option>`).join("")}</optgroup>`).join("")}</select><span class="pf-caret" aria-hidden="true"></span></div>${hint?`<span class="pf-hint ncone" id="${id}-hint" title="${e_(hint)}">${e_(hint)}</span>`:""}</div>`; }
/* the delivery address is a select of the picked parties' addresses (it was a radio card each, too tall for one screen); the hint
   under it spells out the chosen address, apartment included */
function ncAddrHtml(){ return ncSelG("nc-addr","Delivery address","addr",ncAddrGroups(),NC.addr?ncAddrHint(NC.addr):"The customer's addresses, then the people's below.","Not known yet",NC_NEED); }
/* the four fields Send to client refuses without (Project isn't one, on any quote type: QOM-3626, Dec 9) say so on their label row, and the heading's
   countdown counts them, so the number is traceable (Sam, Dec 9; it was "Optional · 0 of 4 filled in" in a grey recap band of
   step 1's facts, which argued against the step and counted fields nothing marked) */
const NC_NEED=`<span class="ncneed">Needed to send</span>`;
function ncLeft(){ const [a,b]=ncSendCount(), n=b-a; return n?`${n} still needed before you send`:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>Nothing left before you send`; }
/* charcoal while counting (the fields aren't a problem yet; amber here would say risk, which the quote page's Before you send says in red once Send is refused), green with a check once done, the audit's "green is done" */
/* Payer (Header Information's "Payer (Sold To)", with "Same as specifier" there): the customer unless another account on the job pays,
   e.g. the contractor (SC call, Dec 8: today a contractor buying means duplicating the quote) */
function ncPayerHtml(){ const a=ncAccts(); return `<div class="pf">${ncLabRow("nc-payer","Payer")}<div class="pf-box ncsel"><select id="nc-payer" data-ncf="payer">${a.map(([k,l,p])=>`<option value="${k}"${NC.payer===k?" selected":""}>${k==="cust"?"Same as customer":e_(l)} · ${e_(p.name)}</option>`).join("")}</select><span class="pf-caret" aria-hidden="true"></span></div></div>`; }
/* step 2 shows the specifier from step 1 first among the parties, read-only: all the people on the job in one place (SC call, Dec 8);
   it's picked in step 1 because the list is searched and sorted by it (Leslie and Annie never use the quote number) */
function ncSpecRO(){ const s=NC.spec;
  return `<div class="pf nccust">${ncLabRow("nc-sro","Specifier")}
    <div class="pf-box ncpicked"><input id="nc-sro" value="${s?e_(s.name+" · "+s.firm):""}" placeholder="None yet" readonly aria-readonly="true"${s?' aria-describedby="nc-sro-sum"':""}><button type="button" class="ncchg" data-ncspec>${s?"Change":"Add"}</button></div>
    ${s?`<span class="pf-hint ncone" id="nc-sro-sum">${e_(s.city)} · from step 1</span>`:""}</div>`; }
/* Customer PO beside the project name / quote description on step 1 (Aliza, Dec 16 UAT: description, project name and PO are three
   ways an SC names the same job, so they belong together; it was on step 2 under Delivery and billing). Optional, still starts as the
   description, 20 characters (M3's CUOR). m3-services' create writes it to M3 with the rest of the header (ChgOrderRef). */
function ncPoHtml(){ return `<div class="pf">${ncLabRow("nc-po","Customer PO number")}<div class="pf-box"><input id="nc-po" maxlength="20" autocomplete="off" value="${e_((NC.poSet?NC.po:NC.desc).slice(0,20))}" title="Starts as the quote description. Up to 20 characters."${!NC.poSet&&NC.desc.trim().length>20?' aria-describedby="nc-po-warn"':""}></div>${!NC.poSet&&NC.desc.trim().length>20?`<span class="ncwarn" id="nc-po-warn">${NC_WSVG}Cut to 20 characters, M3's limit.</span>`:""}</div>`; }
function ncSec2Html(){ const c=NC.cust, com=c&&ncType(c)==="Commercial";
  return `<section class="ncsec" aria-label="Needed before you send">
  <div class="ncgrp nchrow"><h3>Who's on this job</h3><span class="ncct${ncSendCount()[0]===ncSendCount()[1]?" done":""}" role="status" aria-live="polite">${ncLeft()}</span></div>
  <p class="pf-hint ncguide">Add at least three people when you know them: they're how other showrooms find this job. You can add them later.</p>
  <div class="ncrow">${ncSpecRO()}${ncPartyHtml(NC_SLOTS[0])}</div>
  <div class="ncrow">${ncPartyHtml(NC_SLOTS[1])}${ncPartyHtml(NC_SLOTS[2])}</div>
  ${NC.more?`<div class="ncrow">${ncPartyHtml(NC_SLOTS[3])}${NC.more>1?ncPartyHtml(NC_SLOTS[4]):""}</div>`:""}
  ${NC.more<2?`<button type="button" class="nclink" data-ncmore>+ Add another architect or designer</button>`:""}
  <div class="ncgrp"><h3>Delivery and billing</h3></div>
  <div class="ncrow">${ncAddrHtml()}${ncSelG("nc-shipto","Delivery contact","shipto",ncCtGroups(c),"","Choose",NC_NEED)}</div>
  <div class="ncrow">${ncPayerHtml()}${ncSelG("nc-billto","Payer contact","billto",ncCtGroups(ncPayer()),"","Choose",NC_NEED)}</div>
  <div class="ncrow">${ncSelHtml("nc-svc","Service level","svc",NC_SVC.map(x=>[x,x]),"","Choose",NC_NEED)}${ncSelHtml("nc-proj","Project","proj",NC_PROJ.map(x=>[x,x]),"",com?"Choose":"None","")}</div>
  </section>`; }
/* party combobox: the customer's pattern, with "Create client" as the list's last option */
function ncPList(k){ const inp=q("#nc-p-"+k), ul=q("#nc-p-"+k+"-list"); if(!ul) return; const s=NC.pt[k], t=s.q.trim(), m=ncPMatches(k,t); s.res=m;
  if(!t){ ul.hidden=true; inp.setAttribute("aria-expanded","false"); inp.removeAttribute("aria-activedescendant"); return; }
  const n=m.length; s.act=Math.min(Math.max(s.act,0),n);
  ul.innerHTML=m.map((p,i)=>`<li role="option" id="nc-p-${k}-o${i}" data-ncpo="${k}|${i}" aria-selected="${i===s.act}"><b>${e_(p.name)}</b><span>${p.id} · ${e_(p.kind)} · ${e_(ncAddr(p))}</span></li>`).join("")
    +`<li role="option" class="nccreate" id="nc-p-${k}-o${n}" data-ncpo="${k}|${n}" aria-selected="${s.act===n}"><b>+ Create client “${e_(t)}”</b><span>${n?"Not in the list? Create it in M3 without leaving this page.":"No client matches. Create it in M3 without leaving this page."}</span></li>`;
  ul.hidden=false; inp.setAttribute("aria-expanded","true"); inp.setAttribute("aria-activedescendant",`nc-p-${k}-o${s.act}`); q(`#nc-p-${k}-o${s.act}`)?.scrollIntoView({block:"nearest"}); }
function ncPSet(k,p){ const s=NC.pt[k]; s.v=p; s.q=""; if(k==="own"&&p&&!NC.addr) NC.addr="own"; ncPrefill(); ncRefresh("#nc-p-"+k); }
function ncPPick(k,i){ const s=NC.pt[k]; if(i>=s.res.length){ ncCCOpen(k,s.q.trim()); return; } ncPSet(k,s.res[i]); }
/* Create client: a short version of production's New Client wizard (Client Info, then Financial & Delivery, Contacts, Summary and
   Confirmation), opened over the form as the delivery-address picker's "create client" opens it today, so the SC doesn't open a second
   Sales Portal tab. It asks only Client Info; the other steps take the showroom's defaults (an assumption, for Pauline). */
/* Dec 8, after a check against production: the parties are saved as contacts (a person on an account, first and last name, phone and
   email; sp-fe Associations), so a new client needs a contact person to fill a party slot or be the Delivery or Payer contact; the
   Contacts step is optional in the wizard, so here too, with what it costs said plainly. Email is the contact's, not the account's.
   Client rank and price category come from the client type (Homeowner and Other only take No rank: Confluence "Client CRUD"). */
const ncCC=document.createElement("div"); ncCC.className="dlgwrap ncccw"; ncCC.hidden=true; document.body.append(ncCC);
const NC_KINDS=["Homeowner","Contractor","Architect","Designer","Other"];
function ncCCOpen(k,name){ NC.cc={k,name:name||"",kind:ncSlot(k)[2][0],a1:"",a2:"",city:"",st:"",zip:"",phone:"",res:k==="own",fn:"",ln:"",ce:"",cp:"",tried:false};
  if(NC.cc.kind==="Homeowner"&&NC.cc.name){ const w=NC.cc.name.trim().split(/\s+/); NC.cc.fn=w[0]||""; NC.cc.ln=w.slice(1).join(" "); }
  const ul=q("#nc-p-"+k+"-list"); if(ul) ul.hidden=true; ncCCRender(false); ncCC.hidden=false; q(NC.cc.name?"#ncc-a1":"#ncc-name")?.focus(); }
function ncCCClose(){ const k=NC.cc?.k; ncCC.hidden=true; ncCC.innerHTML=""; NC.cc=null; if(k) (q("#nc-p-"+k)||q(`[data-nccreate="${k}"]`))?.focus(); }
function ncCCErr(){ const c=NC.cc, e={}; if(!c.name.trim()) e.name="Enter the client's name"; if(!c.a1.trim()) e.a1="Enter the street address";
  if(!c.city.trim()) e.city="Enter the city"; if(!/^[A-Za-z]{2}$/.test(c.st.trim())) e.st="Enter the 2-letter state"; if(!/^\d{5}(-\d{4})?$/.test(c.zip.trim())) e.zip="Enter a 5-digit ZIP code";
  if(c.phone.replace(/\D/g,"").length<10) e.phone="Enter a 10-digit phone number";
  if(!c.fn.trim()) e.fn="Enter the contact's first name"; if(!c.ln.trim()) e.ln="Enter the contact's last name";
  if(c.ce.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.ce.trim())) e.ce="Enter a valid email, or leave it blank"; if(c.cp.trim()&&c.cp.replace(/\D/g,"").length<10) e.cp="Enter a 10-digit phone number, or leave it blank";
  return e; }
function ncCCRender(busy){ const c=NC.cc, e=c.tried?ncCCErr():{}, n=Object.keys(e).length, l=ncSlot(c.k)[1].toLowerCase();
  const fld=(id,lab,req,o={})=>`<div class="pf${o.cls?" "+o.cls:""}"><div class="pf-l"><label for="ncc-${id}">${lab}${req?NC_REQ:""}</label></div><div class="pf-box${e[id]?" bad":""}"><input id="ncc-${id}" data-cc="${id}" value="${e_(c[id])}" autocomplete="off"${o.max?` maxlength="${o.max}"`:""}${o.ph?` placeholder="${o.ph}"`:""}${o.type?` type="${o.type}"`:""}${req?' aria-required="true"':""} aria-invalid="${!!e[id]}"${e[id]?` aria-describedby="ncc-${id}-err"`:""}></div>${e[id]?`<span class="ncerr" id="ncc-${id}-err">${e_(e[id])}</span>`:""}</div>`;
  ncCC.innerHTML=`<div class="dlg ncdlg" role="dialog" aria-modal="true" aria-labelledby="nccT" aria-describedby="nccD"><form id="nccF" novalidate>
  <h2 id="nccT">Create client</h2><p id="nccD" class="ncsub">Added to this quote as the ${l} once M3 creates it. Fields marked * are needed.</p>
  <div class="ncccg">
  <div class="pf"><div class="pf-l"><label for="ncc-kind">Client type${NC_REQ}</label></div><div class="pf-box ncsel"><select id="ncc-kind" data-cc="kind">${NC_KINDS.map(x=>`<option${x===c.kind?" selected":""}>${x}</option>`).join("")}</select><span class="pf-caret" aria-hidden="true"></span></div></div>
  ${fld("name","Client name",1,{max:36})}
  ${fld("a1","Address line 1",1,{max:36,cls:"wide"})}
  ${fld("a2","Address line 2",0,{max:36,ph:"Apt, suite or unit",cls:"wide"})}
  ${fld("city","City",1,{max:40})}
  <div class="ncrow">${fld("st","State",1,{max:2})}${fld("zip","Postal code",1,{max:10})}</div>
  ${fld("phone","Phone",1,{type:"tel"})}
  <label class="pf-chk ncccres"><input type="checkbox" data-cc="res"${c.res?" checked":""}>Residential address</label>
  <p class="ncnote wide">Client rank ${["Homeowner","Other"].includes(c.kind)?"No rank":"and price category"} ${["Homeowner","Other"].includes(c.kind)?"and the price category come":"come"} from the client type. Financial and delivery details start from your showroom's defaults.</p>
  <div class="wide ncctsep"><b>Contact person</b><span class="pf-hint">Saved on the quote as this person. ${c.kind==="Homeowner"?"Usually the homeowner. ":""}Email and phone can wait.</span></div>
  ${fld("fn","First name",1,{max:30})}${fld("ln","Last name",1,{max:30})}${fld("ce","Email",0,{type:"email"})}${fld("cp","Contact phone",0,{type:"tel",ph:"Blank uses the client's phone"})}
  </div>
  <div class="ncacts"><span class="nclive" role="status" aria-live="polite">${n?n===1?"1 field needs attention":n+" fields need attention":""}</span><button type="button" class="btn ghost" data-ccx${busy?" disabled":""}>Cancel</button><button type="submit" class="btn" id="nccGo"${busy?' aria-disabled="true"':""}>${busy?'<span class="ncspin" aria-hidden="true"></span>Creating the client in M3…':"Create client"}</button></div></form></div>`;
  if(busy) ncCC.querySelectorAll("input,select").forEach(x=>x.disabled=true); }
ncCC.addEventListener("input",ev=>{ const k=ev.target.dataset.cc; if(k&&NC.cc) NC.cc[k]=ev.target.type==="checkbox"?ev.target.checked:ev.target.value; });
ncCC.addEventListener("change",ev=>{ const k=ev.target.dataset.cc; if(!k||!NC.cc) return; NC.cc[k]=ev.target.type==="checkbox"?ev.target.checked:ev.target.value; if(k==="kind") NC.cc.res=NC.cc.kind==="Homeowner"; if(k==="kind"){ ncCCRender(false); q(`#nccF [data-cc="${k}"]`)?.focus(); } });
ncCC.addEventListener("click",ev=>{ if(ev.target.closest("[data-ccx]")) ncCCClose(); });
ncCC.addEventListener("keydown",ev=>{ if(ev.key==="Escape"&&q("#nccGo")?.getAttribute("aria-disabled")!=="true"){ ev.preventDefault(); ev.stopPropagation(); ncCCClose(); return; }
  if(ev.key==="Tab"){ const f=[...ncCC.querySelectorAll("input:not(:disabled),select:not(:disabled),button:not(:disabled)")], a=f[0], z=f[f.length-1]; /* keep focus in the dialog */
    if(ev.shiftKey&&document.activeElement===a){ ev.preventDefault(); z.focus(); } else if(!ev.shiftKey&&document.activeElement===z){ ev.preventDefault(); a.focus(); } } });
ncCC.addEventListener("submit",ev=>{ ev.preventDefault(); const c=NC.cc; if(!c||q("#nccGo").getAttribute("aria-disabled")==="true") return;
  const e=ncCCErr(); if(Object.keys(e).length){ c.tried=true; ncCCRender(false); q("#ncc-"+Object.keys(e)[0])?.focus(); return; }
  ncCCRender(true);
  setTimeout(()=>{ if(!NC.cc) return; const who=c.name.trim().replace(/\s+/g," "), id=String(30012400+NC.made.length*13);
    const cn=`${c.fn.trim()} ${c.ln.trim()}`;
    const p={id,name:who.toUpperCase(),kind:c.kind,a1:c.a1.trim(),a2:c.a2.trim(),city:`${c.city.trim()}, ${c.st.trim().toUpperCase()} ${c.zip.trim()}`,who:cn||who,isNew:true,
      ct:[{n:cn,r:c.kind==="Homeowner"?"Homeowner":"Contact",e:c.ce.trim()}]};
    NC_MADE.unshift(p);
    NC.made.unshift(p); const k=c.k; ncCC.hidden=true; ncCC.innerHTML=""; NC.cc=null; ncPSet(k,p);
    barToast("Client created",`${who} · M3 client ID ${id}. Added as the ${ncSlot(k)[1].toLowerCase()}.`); },1500); }); // the build would wait on M3's answer, which the SC says can take a few minutes
/* the two steps as a small indicator beside the title (Sam, Dec 8: one line in place of the intro and each step's own heading row) */
const ncSteps=()=>`<ol class="ncsteps" aria-label="Steps">${["Needed to create","Before you send"].map((t,i)=>`<li${NC.step===i+1?' aria-current="step"':""}${NC.step>i+1?' class="done"':""}><span class="ncsn" aria-hidden="true">${i+1}</span>${t}<span class="sr">${NC.step===i+1?", current step":NC.step>i+1?", done":""}</span></li>`).join("")}</ol>`;
function renderNc(busy){ ncTidy(); const e=ncErrors(), n=Object.keys(e).length;
  nc.innerHTML=`<form class="nccard" id="ncForm" aria-labelledby="ncT" novalidate><div class="nchead"><h1 id="ncT" tabindex="-1">New quote</h1>${ncSteps()}</div>${NC.step===2?`${ncSec2Html()}
  <div class="ncdef ncdef1">${ncDefLine()}</div>
  <div class="ncacts"><button type="button" class="btn ghost" id="ncBack"${busy?" disabled":""}>Back</button><span class="ncgap"></span><button type="button" class="btn ghost" id="ncDiscard"${busy?" disabled":""}>Cancel</button><button type="submit" class="btn" id="ncCreate" title="Creates the quote now. Anything still needed shows in Before you send."${busy?' aria-disabled="true"':""}>${busy?'<span class="ncspin" aria-hidden="true"></span>Creating the quote in M3…':"Create quote"}</button></div></form>`:`<p class="ncsub">Fields marked * are needed to create the quote in M3.</p>
  <div class="pf nccust" id="ncCust">${ncCustHtml(e)}</div>
  <div class="ncrow"><div id="ncSubW">${ncSubHtml(e)}</div>${ncStatHtml()}</div>
  <div class="pf nccust" id="ncSpec">${ncSpecHtml(e)}</div>
  <div class="ncrow">${ncDescHtml(e)}${ncPoHtml()}</div>
  <div class="ncrow">${ncDateHtml("conv","Est. Conv. Date","On or before the Requested Delivery Date.",ncD(new Date()),NC.rdd?ncD(NC.rdd+"T00:00"):null,e)}${ncDateHtml("rdd","Requested Delivery Date",ncAfterCutoff()?"Earliest "+ncLong(ncMinRdd())+": after 3pm ET it can't be today.":"Today is the earliest until 3pm ET.",ncMinRdd(),ncMaxRdd(),e)}</div>
  <div class="ncacts"><span class="nclive" role="status" aria-live="polite">${NC.tried&&n?n===1?"1 field needs attention":n+" fields need attention":""}</span><button type="button" class="btn ghost" id="ncDiscard">Cancel</button><button type="submit" class="btn" id="ncCreate">Continue</button></div></form>`}`;
  if(busy) nc.querySelectorAll("input,select,button:not(#ncCreate)").forEach(x=>x.disabled=true); }
function ncRefresh(focusSel){ const a=document.activeElement?.id; renderNc(false); const f=q(focusSel||(a?"#"+a:"")); if(f) f.focus(); }
/* customer combobox */
function ncList(){ const inp=q("#nc-cust"), ul=q("#ncList"); if(!ul) return; const t=NC.query.trim(), m=ncMatches(t); NC.res=m;
  if(!t){ ul.hidden=true; inp.setAttribute("aria-expanded","false"); inp.removeAttribute("aria-activedescendant"); return; }
  NC.act=Math.min(Math.max(NC.act,0),m.length-1);
  ul.innerHTML=m.length?m.map((c,i)=>`<li role="option" id="ncO${i}" data-nci="${i}" aria-selected="${i===NC.act}"><b>${e_(c.name)}</b><span>${c.id} · ${c.wh} · ${e_(c.city)} · ${ncType(c)}</span></li>`).join(""):`<li class="ncnone" role="option" aria-disabled="true">No customer matches “${e_(t)}”. Try the number or another spelling.</li>`;
  ul.hidden=false; inp.setAttribute("aria-expanded","true"); if(m.length) inp.setAttribute("aria-activedescendant","ncO"+NC.act); else inp.removeAttribute("aria-activedescendant");
  q("#ncO"+NC.act)?.scrollIntoView({block:"nearest"}); }
function ncPick(c){ const keep=NC.cust&&ncCountry(NC.cust)===ncCountry(c); NC.cust=c; NC.query=""; if(!keep) NC.sub=""; ncRefresh(NC.sub?(NC.spec?"#nc-desc":"#nc-spec"):'input[name="ncsub"]'); }
/* specifier combobox: the same pattern as the customer's */
function ncSList(){ const inp=q("#nc-spec"), ul=q("#ncSList"); if(!ul) return; const t=NC.squery.trim(), m=ncSMatches(t); NC.sres=m;
  if(!t){ ul.hidden=true; inp.setAttribute("aria-expanded","false"); inp.removeAttribute("aria-activedescendant"); return; }
  NC.sact=Math.min(Math.max(NC.sact,0),m.length-1);
  ul.innerHTML=m.length?m.map((s,i)=>`<li role="option" id="ncS${i}" data-ncs="${i}" aria-selected="${i===NC.sact}"><b>${e_(s.firm)}</b><span>${e_(s.name)} · ${e_(s.city)}</span></li>`).join(""):`<li class="ncnone" role="option" aria-disabled="true">No specifier matches “${e_(t)}”. Try the contact's name or the city.</li>`;
  ul.hidden=false; inp.setAttribute("aria-expanded","true"); if(m.length) inp.setAttribute("aria-activedescendant","ncS"+NC.sact); else inp.removeAttribute("aria-activedescendant");
  q("#ncS"+NC.sact)?.scrollIntoView({block:"nearest"}); }
function ncSPick(s){ NC.spec=s; NC.squery=""; ncRefresh("#nc-desc"); }
nc.addEventListener("input",ev=>{ const t=ev.target;
  if(t.id==="nc-cust"){ NC.query=t.value; NC.act=0; ncList(); }
  else if(t.id==="nc-spec"){ NC.squery=t.value; NC.sact=0; ncSList(); }
  else if(t.id==="nc-desc"){ NC.desc=t.value; } });
nc.addEventListener("keydown",ev=>{ if(ev.target.id!=="nc-spec"||NC.spec) return; const ul=q("#ncSList"), open=ul&&!ul.hidden, m=NC.sres||[];
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); if(!open){ ncSList(); return; } if(m.length){ NC.sact=(NC.sact+(ev.key==="ArrowDown"?1:-1)+m.length)%m.length; ncSList(); } }
  else if(ev.key==="Enter"){ if(open&&m[NC.sact]){ ev.preventDefault(); ncSPick(m[NC.sact]); } else if(open) ev.preventDefault(); }
  else if(ev.key==="Escape"&&open){ ev.preventDefault(); ev.stopPropagation(); ul.hidden=true; ev.target.setAttribute("aria-expanded","false"); } });
nc.addEventListener("mousedown",ev=>{ const o=ev.target.closest("[data-ncs]"); if(o){ ev.preventDefault(); ncSPick(NC.sres[+o.dataset.ncs]); } });
nc.addEventListener("focusout",ev=>{ if(ev.target.id==="nc-spec") setTimeout(()=>{ const ul=q("#ncSList"); if(ul&&document.activeElement?.id!=="nc-spec"){ ul.hidden=true; q("#nc-spec")?.setAttribute("aria-expanded","false"); } },0); });
nc.addEventListener("focusin",ev=>{ if(ev.target.id==="nc-spec"&&!NC.spec&&NC.squery) ncSList(); });
nc.addEventListener("change",ev=>{ const t=ev.target; if(t.id==="nc-rdd"||t.id==="nc-conv"){ NC[t.id.slice(3)]=t.value; ncRefresh("#"+t.id); return; }
  if(t.id==="nc-desc"){ NC.desc=t.value; if(NC.tried) ncRefresh("#nc-desc"); return; }
  if(ev.target.name==="ncsub"){ NC.sub=ev.target.value; ncRefresh(`input[name="ncsub"][value="${NC.sub}"]`); } });
nc.addEventListener("keydown",ev=>{ if(ev.target.id!=="nc-cust"||NC.cust) return; const ul=q("#ncList"), open=ul&&!ul.hidden, m=NC.res||[];
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); if(!open){ ncList(); return; } if(m.length){ NC.act=(NC.act+(ev.key==="ArrowDown"?1:-1)+m.length)%m.length; ncList(); } }
  else if(ev.key==="Enter"){ if(open&&m[NC.act]){ ev.preventDefault(); ncPick(m[NC.act]); } else if(open) ev.preventDefault(); }
  else if(ev.key==="Escape"&&open){ ev.preventDefault(); ev.stopPropagation(); ul.hidden=true; ev.target.setAttribute("aria-expanded","false"); } });
nc.addEventListener("mousedown",ev=>{ const o=ev.target.closest("[data-nci]"); if(o){ ev.preventDefault(); ncPick(NC.res[+o.dataset.nci]); } });
nc.addEventListener("focusout",ev=>{ if(ev.target.id==="nc-cust") setTimeout(()=>{ const ul=q("#ncList"); if(ul&&document.activeElement?.id!=="nc-cust"){ ul.hidden=true; q("#nc-cust")?.setAttribute("aria-expanded","false"); } },0); });
nc.addEventListener("focusin",ev=>{ if(ev.target.id==="nc-cust"&&!NC.cust&&NC.query) ncList(); });
nc.addEventListener("input",ev=>{ const t=ev.target, k=t.dataset?.ncp; if(k){ NC.pt[k].q=t.value; NC.pt[k].act=0; ncPList(k); return; }
  if(t.id==="nc-po"){ NC.po=t.value; NC.poSet=true; q("#nc-po-warn")?.remove(); t.removeAttribute("aria-describedby"); } else if(t.id==="nc-desc"&&!NC.poSet){ const po=q("#nc-po"); if(po){ po.value=t.value.slice(0,20); /* PO sits beside the description on step 1 now, so its cut warning shows as you type */
    const long=t.value.trim().length>20, w=q("#nc-po-warn"); if(long&&!w){ po.setAttribute("aria-describedby","nc-po-warn"); po.closest(".pf").insertAdjacentHTML("beforeend",`<span class="ncwarn" id="nc-po-warn">${NC_WSVG}Cut to 20 characters, M3's limit.</span>`); } else if(!long&&w){ w.remove(); po.removeAttribute("aria-describedby"); } } } });
nc.addEventListener("keydown",ev=>{ const k=ev.target.dataset?.ncp; if(!k) return; const s=NC.pt[k], ul=q("#nc-p-"+k+"-list"), open=ul&&!ul.hidden, n=(s.res||[]).length+1;
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); if(!open){ ncPList(k); return; } s.act=(s.act+(ev.key==="ArrowDown"?1:-1)+n)%n; ncPList(k); }
  else if(ev.key==="Enter"){ if(open){ ev.preventDefault(); ncPPick(k,s.act); } }
  else if(ev.key==="Escape"&&open){ ev.preventDefault(); ev.stopPropagation(); ul.hidden=true; ev.target.setAttribute("aria-expanded","false"); } });
nc.addEventListener("mousedown",ev=>{ const o=ev.target.closest("[data-ncpo]"); if(!o) return; ev.preventDefault(); const [k,i]=o.dataset.ncpo.split("|"); ncPPick(k,+i); });
nc.addEventListener("focusout",ev=>{ const k=ev.target.dataset?.ncp; if(k) setTimeout(()=>{ const ul=q("#nc-p-"+k+"-list"); if(ul&&document.activeElement?.id!=="nc-p-"+k){ ul.hidden=true; q("#nc-p-"+k)?.setAttribute("aria-expanded","false"); } },0); });
nc.addEventListener("focusin",ev=>{ const k=ev.target.dataset?.ncp; if(k&&!NC.pt[k].v&&NC.pt[k].q) ncPList(k); });
nc.addEventListener("click",ev=>{ if(ev.target.closest("[data-ncscadd]")){ NC.scPick=true; ncRefresh("#nc-scadd"); return; }
  const rm=ev.target.closest("[data-ncscrm]"); if(rm){ NC.scs=NC.scs.filter(n=>n!==rm.dataset.ncscrm); ncRefresh("[data-ncscadd]"); return; } });
nc.addEventListener("change",ev=>{ const t=ev.target; if(t.id==="nc-scadd"&&t.value){ NC.scs.push(t.value); NC.scPick=false; ncRefresh(NC.scs.length>=2?`[data-ncscrm="${t.value}"]`:"[data-ncscadd]"); } });
nc.addEventListener("keydown",ev=>{ if(ev.key==="Escape"&&ev.target.id==="nc-scadd"){ ev.stopPropagation(); NC.scPick=false; ncRefresh("[data-ncscadd]"); } },true);
nc.addEventListener("click",ev=>{ const ch=ev.target.closest("[data-ncpchg]"); if(ch){ const k=ch.dataset.ncpchg; NC.pt[k].v=null; NC.pt[k].q=""; ncRefresh("#nc-p-"+k); return; }
  const cr=ev.target.closest("[data-nccreate]"); if(cr){ ncCCOpen(cr.dataset.nccreate,NC.pt[cr.dataset.nccreate].q.trim()); return; }
  if(ev.target.closest("[data-ncmore]")){ NC.more=Math.min(2,(NC.more||0)+1); ncRefresh("#nc-p-arch"+(NC.more+1)); } });
nc.addEventListener("change",ev=>{ const t=ev.target; if(t.name==="ncaddr"){ NC.addr=t.value; ncRefresh(`input[name="ncaddr"][value="${NC.addr}"]`); }
  else if(t.dataset?.ncf){ NC[t.dataset.ncf]=t.value; if(t.dataset.ncf==="addr"||t.dataset.ncf==="payer") ncPrefill(); ncRefresh("#"+t.id); } });
function openCreate(){ NC={cust:null,query:"",act:0,res:[],sub:"",rdd:"",conv:"",spec:null,squery:"",sact:0,sres:[],desc:"",stat:NC_STAT[0],tried:false,scs:[],scPick:false,
  pt:{own:{v:null,q:"",act:0,res:[]},arch:{v:null,q:"",act:0,res:[]},gc:{v:null,q:"",act:0,res:[]},arch2:{v:null,q:"",act:0,res:[]},arch3:{v:null,q:"",act:0,res:[]}},more:0,made:[],addr:"",shipto:"",billto:"",payer:"cust",svc:"",proj:"",po:"",poSet:false,cc:null,step:1}; renderNc(false); document.body.classList.add("page-create"); scrollTo(0,0); q("#ncT").focus(); }
function leaveCreate(){ document.body.classList.remove("page-create"); }
nc.addEventListener("click",ev=>{ if(ev.target.closest("#ncDiscard")){ leaveCreate(); setPage("quotes"); return; }
  if(ev.target.closest("#ncChg")){ NC.query=""; NC.cust=null; ncRefresh("#nc-cust"); }
  if(ev.target.closest("#ncBack")){ NC.step=1; renderNc(false); scrollTo(0,0); q("#ncT")?.focus(); return; }
  if(ev.target.closest("[data-ncspec]")){ NC.step=1; renderNc(false); const f=q(NC.spec?"#ncSChg":"#nc-spec"); f?.scrollIntoView({block:"center"}); f?.focus(); return; }
  if(ev.target.closest("#ncSChg")){ NC.squery=""; NC.spec=null; ncRefresh("#nc-spec"); } });
nc.addEventListener("submit",ev=>{ ev.preventDefault(); if(q("#ncCreate").getAttribute("aria-disabled")==="true") return;
  const e=ncErrors(); if(Object.keys(e).length){ NC.step=1; NC.tried=true; ncRefresh({cust:"#nc-cust",sub:'input[name="ncsub"]',spec:"#nc-spec",desc:"#nc-desc",rdd:"#nc-rdd",conv:"#nc-conv"}[Object.keys(e)[0]]); return; }
  if(NC.step!==2){ NC.step=2; renderNc(false); scrollTo(0,0); q("#ncT")?.focus(); return; }
  const c=NC.cust, type=ncType(c), sp=NC.spec, desc=NC.desc.trim(), stat=NC.stat, pts=NC_SLOTS.map(([k])=>NC.pt[k].v);
  const py=ncPayer(), xd=ncExpiry(c), expNew=String(xd.getMonth()+1).padStart(2,"0")+"/"+String(xd.getDate()).padStart(2,"0")+"/"+xd.getFullYear();
  const s2={expNew,sc2:NC.scs[0]||"",sc3:NC.scs[1]||"",addr:ncAddrText(NC.addr),payer:py.id+" - "+py.name,shipto:NC.shipto,billto:NC.billto,svc:NC.svc,proj:NC.proj,po:(NC.poSet?NC.po:desc).slice(0,20).trim(),
    p2:pts[0]?ncPLabel(pts[0]):"",p3:pts[1]?ncPLabel(pts[1]):"",p4:pts[2]?ncPLabel(pts[2]):"",p5:pts[3]?ncPLabel(pts[3]):"",p6:pts[4]?ncPLabel(pts[4]):"",roles:{p2:"Homeowner",p3:"Architect or designer",p4:"Contractor",p5:"Architect or designer",p6:"Architect or designer"},fromNew:type};
  renderNc(true);
  setTimeout(()=>{ leaveCreate(); const vw=q("#view"), want=type.toLowerCase(); if(vw&&vw.value!==want){ vw.value=want; vw.dispatchEvent(new Event("change",{bubbles:true})); }
    const sc=q("#scenario"); sc.value="fresh"; sc.dispatchEvent(new Event("change",{bubbles:true}));
    /* what was picked lands on the new quote, saved (the build would save specifier, description and status right after create) */
    if(TF){ const md=v=>v?v.slice(5,7)+"/"+v.slice(8,10)+"/"+v.slice(0,4):"";
      Object.assign(TF,{cust:c.id+" - "+c.name,wh:c.wh,spec:sp?sp.name+" · "+sp.firm:"",aspec:sp?sp.name+" · "+sp.firm:"",desc,status:stat,osub:NC.sub,rdd:md(NC.rdd)||TF.rdd,conv:md(NC.conv)||TF.conv},s2);
      SEND.addr=!!s2.addr; TF_BASE={...TF}; renderFacts(); if(typeof renderSend==="function") renderSend(); }
    /* Contacts (Annie, Dec 8): the new quote's Delivery and Payer contacts are what the SC picked in section 2, or empty, never the Payer
       contact copied into the Delivery contact (the mock used to keep one made-up person in both). Before you send asks for what's empty. */
    setPage("quote"); setPTab(4); q("#q")?.focus();
    barToast("Quote 6000024967 created",`${c.name} · ${type}. Add a room, then products. Details marks what's needed before you send.`); },1400); }); // M3 confirms over a websocket a moment after Create
/* Before you send: a residential quote made in New quote with no homeowner gets a To check item, not a blocker (Sam, Dec 8; the SC said
   SCs won't go back unless prompted). Required or not is Kelli's call. Only quotes made in this visit, so the scenarios don't change. */
if(typeof renderSend==="function"){ const oRS=renderSend; renderSend=function(){ const r=oRS.apply(this,arguments);
  const ul=q("#spCheck"), sec=q("#spCheckSec"); if(ul&&TF&&TF.fromNew==="Residential"&&!["p2","p3","p4","p5","p6"].some(k=>TF.roles?.[k]==="Homeowner"&&String(TF[k]||"").trim())){
    ul.insertAdjacentHTML("beforeend",`<li class="spi warn"><span class="spi-ic">${INFO_ICON}</span><div class="spi-tx"><b>No homeowner on this quote<span class="sr"> · To check</span></b><span>Add the homeowner's client account so the order can be found later. Doesn't block sending.</span></div><button type="button" class="splink" data-nchome>Add homeowner</button></li>`);
    sec.hidden=false; }
  return r; }; }
q("#scenario")?.addEventListener("change",()=>{ if(TF&&TF.fromNew){ ["fromNew","expNew","sc2","sc3"].forEach(k=>{ delete TF[k]; if(TF_BASE) delete TF_BASE[k]; }); renderSend(); } });
/* a quote made in New quote expires when step 2 said (30 days, or 18 months if Commercial, from today), not on the mock quote's date,
   which read "Expired Nov 29, 2026" on a quote created in December (Sam, Dec 9). The mock quote 6000024967 keeps its date. */
{ const g=Object.getOwnPropertyDescriptor(QI,"expires")?.get; if(g) Object.defineProperty(QI,"expires",{configurable:true,get(){ return TF?.fromNew&&TF.expNew?TF.expNew:g.call(QI); }}); } /* another scenario is another quote */
document.addEventListener("click",ev=>{ if(!ev.target.closest("[data-nchome]")) return; P.assoc=true; setPTab(5); renderPTab(); const f=q("#pf-p2"); f?.scrollIntoView({block:"center"}); f?.focus(); });
document.addEventListener("click",ev=>{ if(ev.target.closest("#propNew")){ ev.preventDefault(); if(!P.on){ P.on=true; const w=q("#propOn"); if(w) w.checked=true; try{ localStorage.setItem("qom-v5-proposal","on"); }catch(e){} apply(); } openCreate(); return; } if(P.on&&ev.target.closest("#qlNew")){ ev.preventDefault(); ev.stopPropagation(); openCreate(); } },true);
const oSetPage=setPage; setPage=function(p){ leaveCreate(); return oSetPage.apply(this,arguments); };
/* for ?page=new (the start-up at the end of quotes-list.js) and Back / Forward (wayback.js): the form, empty, on step 1 (Sam, Dec 9) */
window.qomOpenCreate=()=>{ if(!P.on){ P.on=true; const w=q("#propOn"); if(w) w.checked=true; try{ localStorage.setItem("qom-v5-proposal","on"); }catch(e){} apply(); } openCreate(); };

/* ---------- the switch in the demo bar ---------- */
function apply(){
  document.body.classList.toggle("proposal",P.on);
  if(P.on){ acts.append(more); } else { tabs.append(more); P.fold=false; if(S.ptab===5||S.ptab===6) oSetPTab(4); leaveCreate(); if(!pal.hidden) gsClose(); }
  if(P.on&&S.ptab>=0&&S.ptab<=3) setPTab(5);
  if(P.on&&S.qview!=="products"&&typeof setQView==="function") setQView("products");
  document.querySelectorAll("a.ptool").forEach(t=>t.classList.toggle("cur",+t.dataset.ptab===S.ptab));
  applyFold(); placeExpand(); renderQuote(); }
/* the quote panel's expand button sits in the title row between Preview PDF and ••• (Sam, Nov 23), so the panel loses its empty top row.
   In full view the title row is covered, so it goes back to v2's floating "Exit full view" spot */
function placeExpand(){ const eb=q("#expandBtn"); if(!eb) return;
  if(P.on&&!S.expanded){ if(more.parentNode===acts) acts.insertBefore(eb,more); else acts.append(eb); }
  else if(eb.parentNode!==q("#qTop")) q("#qTop").append(eb); }
const oSetExpanded=setExpanded;
setExpanded=function(){ const r=oSetExpanded.apply(this,arguments); placeExpand(); if(!S.expanded&&P.on) q("#expandBtn")?.focus({preventScroll:true}); return r; };
/* settled behaviour is the rule in v5, not a demo-bar choice (Sam, Nov 23): search runs as you type, Spartan components are on, stock shows
   in results, price doesn't (it needs an M3 call per item), and discontinued and in-development items are hidden only by More filters' own
   "Hide…" checkbox. The inputs stay (hidden) because v2's code reads and sets them */
[["liveSearch",true],["spSkin",true],["showStock",true],["showPrice",false],["showDisc",null]].forEach(([id,v])=>{ const c=q("#"+id); if(!c) return;
  if(v!==null&&c.checked!==v){ c.checked=v; c.dispatchEvent(new Event("change",{bubbles:true})); c.dispatchEvent(new Event("click",{bubbles:true})); }
  const l=c.closest("label"); if(l) l.hidden=true; });
document.documentElement.classList.add("sp"); S.stock=true; S.price=false;
const sw=q("#propOn"); if(sw){ sw.checked=P.on; sw.addEventListener("change",()=>{ P.on=sw.checked; try{ localStorage.setItem("qom-v5-proposal",P.on?"on":"off"); }catch(e){} apply(); }); }
apply();
})();
</script>
<script>
/* product search filters, as the Quotes list's (Sam, Nov 25): the set filter's × is the thin Lucide x, and "Clear all" is
   "Clear filters". Wraps v2's renderFilters; the styles are in proposal.css */
(function(){ if(typeof renderFilters!=="function") return;
  const X='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
  /* the chevron is the Quotes list's too: Lucide's 14px chevron-down, not v2's 10x7 one (Sam, Nov 25 audit) */
  const CH='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  const fix=()=>{ document.querySelectorAll("#fpills .fpx").forEach(b=>{ if(!b.querySelector("svg")) b.innerHTML=X; });
    document.querySelectorAll('#fpills .fpbtn svg[viewBox="0 0 12 8"]').forEach(v=>{ v.outerHTML=CH; });
    const c=document.querySelector("#fpills .fpclear"); if(c&&c.textContent!=="Clear filters") c.textContent="Clear filters"; };
  const o=renderFilters; renderFilters=function(){ const r=o.apply(this,arguments); fix(); return r; }; fix(); })();

/* Item number on every result row (Sam, Dec 9; an SC's written feedback on the prototype: "we should still see the Item#
   rather than just the style"). Production's results table (sp-fe quote-product-selection) has an Item Number column on every
   row and no style number; the prototype showed the SKU only in a wide-pane column that went on Nov 16, so no row showed it.
   Now the grey line under the name starts with the item number, "HNHK-N · Status 20", as compact quote lines do (lineMeta);
   the style stays only when the item number doesn't already start with it, as the old 12-digit numbers don't
   ("26-04417-00113 · Style ARSH · Status 50"; "ARBAR-B · Style ARBAR" would say it twice). Matches are
   underlined there too, so an exact item number search shows why the row matched. Wraps v2's renderResults. */
(function(){ if(typeof renderResults!=="function"||typeof hl!=="function") return;
  const fix=()=>{ document.querySelectorAll("#results table.res tbody tr:not(.tray)").forEach(tr=>{
    const b=tr.querySelector(".rdet[data-tray]"), m=tr.querySelector(".ncomp"); if(!b||!m||m.dataset.sku) return;
    const sku=b.dataset.tray, st=(m.textContent.match(/^Style (.*?) · /)||[])[1];
    m.dataset.sku=sku; const dup=!!st&&sku.toUpperCase().startsWith(st.toUpperCase());
    m.innerHTML=`<span class="rsku">${hl(sku)}</span> · `+(dup?m.innerHTML.replace(/^Style [\s\S]*? · /,""):m.innerHTML); }); };
  const o=renderResults; renderResults=function(){ const r=o.apply(this,arguments); fix(); return r; }; fix(); })();

/* ---------- Rooms tool (Sam, Nov 25) ----------
   Full view's Rooms panel was the only thing full view added, so it's a third tool here: Products, Rooms, Details. It shows the
   same panel (#qSide: each room with its line count and "Adding here", a click scrolls the quote to that room, "+ Add room" opens
   the add-room form at its top). The panel node moves into the left pane while Rooms is open and back into the quote for full view.
   It sits beside #ptForm, not inside it, since renderPTab rewrites the form. */
(function(){
  const q=s=>document.querySelector(s);
  PT_FORMS[6]=()=>""; PT_NAMES[6]="Rooms";
  const side=q("#qSide"), home=side.parentNode, view=q("#ptView");
  const host=document.createElement("div"); host.className="ptrooms"; host.id="ptRooms"; view.append(host);
  const on=()=>document.body.classList.contains("proposal")&&S.ptab===6&&!S.expanded;
  function sync(){ const r=on(); document.body.classList.toggle("ptab-rooms",r);
    if(r){ if(side.parentNode!==host) host.append(side); side.hidden=false; }
    else { if(side.parentNode!==home){ home.prepend(side); S.sideAdd=false; } side.hidden=!S.expanded||S.qview!=="products"; } }
  const oSet=setPTab; setPTab=function(n){ const was=S.ptab; oSet(n); if(was===6&&S.ptab!==6) S.sideAdd=false; sync(); if(was!==S.ptab) renderQuote(); };
  const oExp=setExpanded; setExpanded=function(){ const r=oExp.apply(this,arguments); sync(); return r; };
  const oAdd=startAddRoom; startAddRoom=function(){ if(on()){ S.sideAdd=true; renderQuote(); q("#sideRoomType")?.focus(); return; } return oAdd.apply(this,arguments); };
  sync();

  /* The room list (Sam, Nov 25, after seeing it with 12 rooms): each row says what scrolling the quote can't.
     1 Problems: "2 need attention" in red (amber if only risks), counted as on a folded room bar, whether the room is open or not.
     2 Where you are: the room on screen in the quote is marked (a bar on the left and a light fill) as you scroll; a click
       opens the room if it's folded, then scrolls to it.
     3 Room totals: lines and subtotal ("10 lines · $18,240"), before freight and tax.
     4 Rearranging: drag a row by its grip to reorder rooms, or use its "…" menu: Add products here, Move up, Move down,
       Rename, Duplicate, Delete room (the same actions as the room bar's menu, which still works).
     "Adding here" stays as its tag. Full view's Rooms panel gets the same rows. */
  const SR={menu:null,drag:null,view:null};
  const GRIP='<svg width="10" height="14" viewBox="0 0 10 14" aria-hidden="true"><g fill="currentColor"><circle cx="3" cy="3" r="1.2"/><circle cx="7" cy="3" r="1.2"/><circle cx="3" cy="7" r="1.2"/><circle cx="7" cy="7" r="1.2"/><circle cx="3" cy="11" r="1.2"/><circle cx="7" cy="11" r="1.2"/></g></svg>';
  const dots='<svg width="14" height="4" viewBox="0 0 14 4" aria-hidden="true"><circle cx="2" cy="2" r="1.5" fill="currentColor"/><circle cx="7" cy="2" r="1.5" fill="currentColor"/><circle cx="12" cy="2" r="1.5" fill="currentColor"/></svg>';
  const sub=r=>r.lines.reduce((a,l)=>a+l.qty*l.unit,0);
  const isOpen=x=>S.allOpen?!S.folded.includes(x.name):(S.room===x.name&&S.collapsedFor!==x.name);
  function rowHtml(r,i,n){ const nm=esc(r.name), k=r.lines.length, a=roomAttention(r), cur=S.room===r.name, m=SR.menu===r.name;
    const warn=a.n?`<span class="srwarn ${a.sev}" data-srgo="${nm}">${RI.bad}${a.n} need${a.n===1?"s":""} attention</span>`:"";
    const item=(act,label,dis)=>`<button type="button" role="menuitem" data-sract="${act}" data-srname="${nm}"${dis?' aria-disabled="true"':""}>${label}</button>`;
    return `<div class="srow${SR.view===r.name?" inview":""}${cur?" adding":""}${m?" menuopen":""}" data-srrow="${nm}" draggable="true">
      <span class="srgrip" title="Drag to reorder">${GRIP}</span>
      <button type="button" class="srgo" data-srgo="${nm}"${SR.view===r.name?' aria-current="location"':""}><span class="srname">${nm} <span class="srcnt">· ${k} line${k===1?"":"s"}</span></span>${cur?'<span class="sr">, adding here</span>':""}${k?`<span class="srline"><span class="srmeta">${money(sub(r))}</span></span>`:""}</button>${warn}
      <button type="button" class="srmore" data-srmore="${nm}" aria-haspopup="menu" aria-expanded="${m}" aria-label="More actions for ${nm}">${dots}</button>
      ${m?`<div class="lmenu srmenu" role="menu" aria-label="Actions for ${nm}">${cur?"":item("here","Add products here")}${item("up","Move up",i===0)}${item("down","Move down",i===n-1)}<hr class="lmsep">${item("ren","Rename room")}${item("dup","Duplicate room")}${item("del","Delete room")}</div>`:""}
    </div>`; }
  function paint(){ const box=q("#sideRooms"); if(!box) return; const rs=S.quote.rooms;
    const h=q("#sideRoomsH"); if(h) h.textContent=rs.length?`${rs.length} room${rs.length===1?"":"s"}`:"Rooms"; /* "3 rooms", not "Rooms · 3" (Sam, Nov 25) */
    if(!rs.length) return;
    box.querySelectorAll(".srow,.sroom").forEach(e=>e.remove());
    box.insertAdjacentHTML("beforeend",rs.map((r,i)=>rowHtml(r,i,rs.length)).join("")); }
  const oRQ=renderQuote; renderQuote=function(){ const r=oRQ.apply(this,arguments); paint(); spy(); return r; };
  /* where you are: the last room whose bar has reached the line under the quote's toolbar */
  function spy(){ const bar=q(".qbar"), bl=[...document.querySelectorAll("#rooms .rmblock")]; if(!bar||!bl.length) return;
    const y=bar.getBoundingClientRect().bottom+24; let v=bl[0].dataset.rm; bl.forEach(b=>{ if(b.getBoundingClientRect().top<=y) v=b.dataset.rm; });
    const atEnd=(()=>{ let s=scrollerOf(bl[0]); if(!s||!s.getBoundingClientRect) s=document.scrollingElement; return Math.ceil(s.scrollTop+s.clientHeight)>=s.scrollHeight-2; })(); if(atEnd&&bl.length&&bl[bl.length-1].getBoundingClientRect().top<innerHeight) v=bl[bl.length-1].dataset.rm;
    if(v===SR.view) return; SR.view=v;
    document.querySelectorAll("#sideRooms .srow").forEach(e=>{ const on=e.dataset.srrow===v; e.classList.toggle("inview",on); const b=e.querySelector(".srgo"); on?b.setAttribute("aria-current","location"):b.removeAttribute("aria-current"); });
    /* keep the marked room in sight: scroll the left pane (never the page) just enough to show it */
    const row=q("#sideRooms .srow.inview"), s=row&&scrollerOf(row); if(!s||!s.getBoundingClientRect||s===document.scrollingElement||s===document.documentElement||s===document.body) return;
    const sr=s.getBoundingClientRect(), rr=row.getBoundingClientRect(); if(rr.top<sr.top+8) s.scrollTop-=sr.top+8-rr.top; else if(rr.bottom>sr.bottom-8) s.scrollTop+=rr.bottom-sr.bottom+8; }
  let raf=0; document.addEventListener("scroll",()=>{ if(raf) return; raf=requestAnimationFrame(()=>{ raf=0; spy(); }); },true);
  /* One room at a time (Sam, Nov 25): across the quote page, picking a room (its bar, the Rooms list, the search side's
     "Adding to" picker) makes it the room you're adding to, opens it and folds the others, then scrolls the quote to it.
     Clicking the open room's own bar still folds it, and Collapse all / Expand all still work; after Expand all, picking
     another room goes back to one open. Find in this quote still opens the rooms it lands in without changing Adding here. */
  const oPick=pickRoom; pickRoom=function(name){ if(!document.body.classList.contains("proposal")) return oPick.apply(this,arguments); const was=S.room, wasAll=S.allOpen; S.allOpen=false; S.folded=[]; oPick.apply(this,arguments);
    if((was!==name||wasAll)&&!S.expanded) requestAnimationFrame(()=>{ const blk=document.querySelector(`#rooms .rmblock[data-rm="${CSS.escape(name)}"]`); if(blk&&blk.offsetParent) revealBelowHeader(blk); }); };
  const oToggle=toggleRoom; toggleRoom=function(name){ if(document.body.classList.contains("proposal")&&name!==S.room){ pickRoom(name); document.querySelector(`[data-toggleroom="${CSS.escape(name)}"]`)?.focus({preventScroll:true}); return; } return oToggle.apply(this,arguments); };
  /* a click in the Rooms list does the same */
  function go(name){ const r=S.quote.rooms.find(x=>x.name===name); if(!r) return;
    pickRoom(name);
    const blk=document.querySelector(`#rooms .rmblock[data-rm="${CSS.escape(name)}"]`); if(!blk) return;
    revealBelowHeader(blk); SR.view=null; spy(); }
  /* the menu opens upward when the footer bar (or the pane's edge) would cover it and there's room above */
  function placeMenu(){ const m=q("#sideRooms .srmenu"); if(!m) return; const row=m.closest(".srow"), s0=scrollerOf(row), sc=s0&&s0.getBoundingClientRect?s0:null, bar=q("#pbar");
    const lim=Math.min(bar&&bar.offsetParent?bar.getBoundingClientRect().top:innerHeight, sc&&sc!==document.scrollingElement?sc.getBoundingClientRect().bottom:innerHeight)-8;
    const top=sc&&sc!==document.scrollingElement?sc.getBoundingClientRect().top:0;
    if(m.getBoundingClientRect().bottom>lim&&row.getBoundingClientRect().top-m.offsetHeight>top+8) m.classList.add("up"); }
  function move(name,d){ const rs=S.quote.rooms, i=rs.findIndex(x=>x.name===name), j=i+d; if(i<0||j<0||j>=rs.length) return;
    [rs[i],rs[j]]=[rs[j],rs[i]]; S.dirty=true; renderRoomMenu(); renderQuote(); showToast(`Moved ${name} ${d<0?"up":"down"}`,"ok"); }
  side.addEventListener("click",ev=>{
    const g=ev.target.closest("[data-srgo]"); if(g){ ev.stopPropagation(); SR.menu=null; go(g.dataset.srgo); return; }
    const mo=ev.target.closest("[data-srmore]"); if(mo){ ev.stopPropagation(); const n=mo.dataset.srmore; SR.menu=SR.menu===n?null:n; paint(); placeMenu(); (SR.menu?q("#sideRooms .srmenu [role=menuitem]:not([aria-disabled])"):q(`[data-srmore="${CSS.escape(n)}"]`))?.focus(); return; }
    const a=ev.target.closest("[data-sract]"); if(a){ ev.stopPropagation(); if(a.getAttribute("aria-disabled")==="true") return; const n=a.dataset.srname, act=a.dataset.sract; SR.menu=null;
      if(act==="here"){ pickRoom(n); setPTab(4); q("#q")?.focus(); return; }
      if(act==="up"||act==="down"){ move(n,act==="up"?-1:1); q(`[data-srmore="${CSS.escape(n)}"]`)?.focus(); return; }
      if(act==="ren"){ setPTab(4); startRename(n); return; }
      if(act==="dup"){ duplicateRoom(n); return; }
      if(act==="del"){ paint(); removeRoom(n); return; } } });
  document.addEventListener("click",ev=>{ if(SR.menu&&!ev.target.closest(".srmenu,[data-srmore]")){ SR.menu=null; paint(); } },true);
  document.addEventListener("keydown",ev=>{ if(ev.key==="Escape"&&SR.menu){ const n=SR.menu; SR.menu=null; paint(); q(`[data-srmore="${CSS.escape(n)}"]`)?.focus(); } });
  /* drag a row to reorder: it lands before or after the row you drop on, by which half you're over */
  side.addEventListener("dragstart",ev=>{ const r=ev.target.closest?.(".srow"); if(!r) return; SR.drag=r.dataset.srrow; r.classList.add("dragging"); ev.dataTransfer.effectAllowed="move"; try{ ev.dataTransfer.setData("text/plain",SR.drag); }catch(e){} });
  side.addEventListener("dragover",ev=>{ const r=ev.target.closest?.(".srow"); if(!SR.drag||!r) return; ev.preventDefault();
    const after=ev.clientY>r.getBoundingClientRect().top+r.offsetHeight/2; side.querySelectorAll(".srow").forEach(e=>e.classList.remove("dropb","dropa")); if(r.dataset.srrow!==SR.drag) r.classList.add(after?"dropa":"dropb"); });
  side.addEventListener("drop",ev=>{ const r=ev.target.closest?.(".srow"); if(!SR.drag||!r) return; ev.preventDefault(); const after=r.classList.contains("dropa"), n=SR.drag;
    if(r.dataset.srrow!==n&&moveItem(S.quote.rooms,x=>x.name===n,x=>x.name===r.dataset.srrow,after)){ S.dirty=true; renderRoomMenu(); renderQuote(); showToast(`Moved ${n}`,"ok"); } });
  side.addEventListener("dragend",()=>{ SR.drag=null; side.querySelectorAll(".srow").forEach(e=>e.classList.remove("dragging","dropb","dropa")); });
  paint(); spy();
})();
</script>
<script>
/* Commercial pricing, quieter still (Sam, Dec 4; the row's layout is in proposal.css). On compact lines (Show details off):
   - "Default: 60.00" shows only when the margin differs from it. When they match, screen readers still hear it, and the
     cost ⓘ stays beside the margin.
   - "Apply this unit price to the same item…" shows only once that line's price has been changed in this visit (Unit $,
     Line $ or Margin %), or while it's ticked (a copy ticked from another line shows it too). Ticking it applies the line's
     current price to the other copies straight away (v2's syncLike), so it still works after the edit.
   Show details on keeps v2's behaviour: both always shown. */
(function(){
  const EDITED=new WeakSet(), PEND=[];
  const lineOf=key=>{ const [room,sku]=String(key).split("|"); return S.quote.rooms.find(x=>x.name===room)?.lines.find(x=>x.sku===sku); };
  // before v2's change handler: note the line's price, so the next render can tell whether it really changed
  document.addEventListener("change",e=>{ const t=e.target; if(!t.dataset?.cp||!t.dataset.key) return; const l=lineOf(t.dataset.key); if(l) PEND.push([l,l.unit]); },true);
  function quietPricing(){
    PEND.splice(0).forEach(([l,u])=>{ if(l.unit!==u) EDITED.add(l); });
    if(S.det) return;
    document.querySelectorAll("#rooms .line.compact .cpx").forEach(c=>{
      const mg=c.querySelector(".mg"), cv=mg&&mg.querySelector(".cv"), dm=mg&&mg.querySelector(".dm");
      if(dm&&!dm.querySelector(".dmt")){ const tn=[...dm.childNodes].find(n=>n.nodeType===3&&n.textContent.trim()); if(tn){ const s=document.createElement("span"); s.className="dmt"; tn.replaceWith(s); s.append(tn); } }
      const dt=dm&&dm.querySelector(".dmt"), dv=dt?dt.textContent.replace(/[^0-9.-]/g,""):"", mv=cv?cv.textContent.trim():"";
      if(mg) mg.classList.toggle("atdef",!!dv&&dv===mv);
      const box=c.querySelector(".like input[data-like]");
      if(box){ const l=lineOf(box.dataset.like); box.closest(".like").classList.toggle("lkoff",!(box.checked||(l&&EDITED.has(l)))); }
    }); }
  const oRQ=renderQuote; renderQuote=function(){ const r=oRQ.apply(this,arguments); quietPricing(); return r; };
  quietPricing();
})();
/* Rooms folded into the quote pane, piloted with the horizontal tabs (Sam, Dec 9: the Rooms flow was confusing; rooms were in three places,
   the Adding-to picker, the Rooms tool and the room bars, and a click in any did the same thing to the others). In the scenario: no Rooms
   tab, so the left pane is Products and Details; a folded room bar shows the room's subtotal (before freight and tax) at its right, before
   the attention pill and the "…", so Collapse all is the rooms overview the tool used to be; and the toolbar's "2 rooms" is a menu of the
   rooms (name, line count and subtotal, the attention count, "Adding here" on the room you're adding to): a pick scrolls to the room and makes
   it the one you're adding to, as the Rooms tool's rows did. Arrow keys move, Esc closes and returns focus. Drag to reorder is still on the
   bars. Undone when the scenario changes (the bars and toolbar re-render without these). `.rsub`, `.rjump`, `.rjmenu` in proposal.css */
(function(){
  const q=s=>document.querySelector(s), on=()=>document.body.classList.contains("pt-top");
  const sub=r=>r.lines.reduce((a,l)=>a+l.qty*l.unit,0);
  const CHEV='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
  let open=false;
  const menu=rs=>`<div class="lmenu rjmenu" role="menu" aria-label="Rooms on this quote">${rs.map(r=>{ const a=roomAttention(r), cur=S.room===r.name, k=r.lines.length;
    return `<button type="button" role="menuitem" data-rjgo="${esc(r.name)}"${cur?' aria-current="true"':""}><span class="rjname"><span class="rjnm" title="${esc(r.name)}">${esc(r.name)}</span>${cur?'<span class="rjcur">Adding here</span>':""}</span><span class="rjmeta">${k} line${k===1?"":"s"}${k?` · ${money(sub(r))}`:""}</span>${a.n?`<span class="rjwarn ${a.sev}" title="${a.n} line${a.n===1?"":"s"} need${a.n===1?"s":""} attention">${a.n}</span>`:""}</button>`; }).join("")}</div>`;
  function paint(){ if(!on()) return;
    if(S.ptab===6) setPTab(4); /* the tab is hidden in this scenario */
    document.querySelectorAll("#rooms .rmblock").forEach(b=>{ const h=b.querySelector(".roomhdr"), ch=h&&h.querySelector(".rchev"), end=h&&h.querySelector(".hdrend"); if(!h||!end||h.querySelector(".rsub")) return;
      if(ch&&ch.getAttribute("aria-expanded")==="false"){ const r=S.quote.rooms.find(x=>x.name===b.dataset.rm); if(r&&r.lines.length) end.insertAdjacentHTML("afterbegin",`<span class="rsub" title="Room subtotal, before freight and tax">${money(sub(r))}</span>`); } });
    const c=q("#qtCount"); if(!c||c.hidden||c.querySelector(".rjump")) return; const rs=S.quote.rooms; if(!rs.length) return;
    const rc=`${rs.length} room${rs.length===1?"":"s"}`; if(!c.innerHTML.includes(rc)) return;
    c.innerHTML=c.innerHTML.replace(rc,`<span class="rjwrap"><button type="button" class="rjump" aria-haspopup="menu" aria-expanded="${open}" title="Jump to a room">${rc}${CHEV}</button>${open?menu(rs):""}</span>`); }
  const oRQ=renderQuote; renderQuote=function(){ const r=oRQ.apply(this,arguments); paint(); return r; };
  function go(name){ pickRoom(name); const blk=document.querySelector(`#rooms .rmblock[data-rm="${CSS.escape(name)}"]`); if(blk&&typeof revealBelowHeader==="function") revealBelowHeader(blk); }
  document.addEventListener("click",ev=>{ if(!on()) return;
    const b=ev.target.closest(".rjump"); if(b){ open=!open; renderQuote(); if(open) q(".rjmenu button[aria-current='true']")?.focus()||q(".rjmenu button")?.focus(); else q(".rjump")?.focus(); return; }
    const g=ev.target.closest("[data-rjgo]"); if(g){ open=false; go(g.dataset.rjgo); return; }
    if(open&&!ev.target.closest(".rjwrap")){ open=false; renderQuote(); } });
  document.addEventListener("keydown",ev=>{ if(!open||!on()) return;
    if(ev.key==="Escape"){ ev.preventDefault(); open=false; renderQuote(); q(".rjump")?.focus(); return; }
    if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ const it=[...document.querySelectorAll(".rjmenu button")]; if(!it.length) return; ev.preventDefault(); const i=it.indexOf(document.activeElement); it[(i+(ev.key==="ArrowDown"?1:-1)+it.length)%it.length].focus(); } });
  if(on()) paint();
})();
</script>
<script>
/* Session timeout (Sam, Dec 9; PostHog Nov 9 to Dec 9: production's "Session Expiring Soon" warning showed 1,003 times to 145 of 208 SCs).
   Production (sp-fe inactivity.service.ts): 30 minutes with no mouse, key or touch in the QOM tab, a 120-second warning from 28 minutes,
   then a sign-out that drops unsaved changes without saying so. Here: the warning says what's at stake and offers Save and stay signed in,
   the tab title counts down so an SC in M3 or Outlook sees it, and the signed-out screen says what was lost. The 30 minutes is IT's call.
   Demo bar: "Session ending" and "Signed out". */
(()=>{
  const q=s=>document.querySelector(s), esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const qno=()=>(window.QI&&QI.no)||"6000024967";
  const onQuote=()=>!document.body.classList.contains("page-quotes")&&!document.body.classList.contains("page-home")&&!document.body.classList.contains("page-order");
  const dirty=()=>onQuote()&&!!q("#discardBtn")&&!q("#discardBtn").hidden;
  const what=()=>{ const m=q("#saveMsg")?.textContent||""; const n=/(\d+) lines? changed/.exec(m); return n?`${n[1]} line${n[1]==="1"?"":"s"} changed`:"unsaved changes"; };
  const canSave=()=>!q("#saveBtn")?.disabled;
  let t=null, left=0, title0=document.title, back=null;
  const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
  const wrap=document.createElement("div"); wrap.className="dlgwrap sessdlg"; wrap.hidden=true; document.body.appendChild(wrap);
  function stop(){ clearInterval(t); t=null; document.title=title0; }
  function close(){ stop(); wrap.hidden=true; wrap.innerHTML=""; back?.focus?.(); }
  function paint(){
    const d=dirty(), s=canSave();
    const tx=d?(s?`You have ${what()} on quote ${qno()}. Save them now, or they'll be lost when you're signed out.`
                 :`You have ${what()} on quote ${qno()}, and it can't be saved yet: ${esc(q("#tipSave")?.textContent||"a required field is empty")}. Stay signed in to finish, or the changes will be lost.`)
             :"Nothing on this page is unsaved.";
    wrap.innerHTML=`<div class="dlg sessbox" role="alertdialog" aria-modal="true" aria-labelledby="sessT" aria-describedby="sessD">
      <h2 id="sessT">Your session is about to end</h2>
      <p class="sessclock" aria-hidden="true"><span id="sessN">${mmss(left)}</span></p>
      <div id="sessD" class="dlgtx"><p>You haven't used QOM for 28 minutes. For security, you'll be signed out when the timer runs out.</p><p class="${d?"sessrisk":""}">${tx}</p></div>
      <p class="sr" id="sessLive" aria-live="polite"></p>
      <div class="dlgbtns"><button type="button" class="dbtn cancel sessout" data-sess="out">Sign out</button>
        ${d&&s?`<button type="button" class="dbtn cancel" data-sess="stay">Stay signed in</button><button type="button" class="dbtn yes" data-sess="save">Save and stay signed in</button>`
              :`<button type="button" class="dbtn yes" data-sess="stay">Stay signed in</button>`}</div></div>`;
  }
  function warn(){ back=document.activeElement; left=120; wrap.hidden=false; paint(); wrap.querySelector(".dbtn.yes").focus(); stop();
    document.title=`(${mmss(left)}) Session ending · ${title0}`;
    t=setInterval(()=>{ left--; if(left<=0){ signedOut(); return; }
      const n=q("#sessN"); if(n) n.textContent=mmss(left); document.title=`(${mmss(left)}) Session ending · ${title0}`;
      if([60,30,10].includes(left)) q("#sessLive").textContent=`${left} seconds until you're signed out.`; },1000); }
  function signedOut(){ const d=dirty(), w=what(); stop(); back=null;
    wrap.hidden=false; wrap.innerHTML=`<div class="dlg sessbox" role="alertdialog" aria-modal="true" aria-labelledby="sessT" aria-describedby="sessD">
      <h2 id="sessT">You were signed out</h2>
      <div id="sessD" class="dlgtx"><p>QOM signs you out after 30 minutes without activity in this tab.</p>
      ${d?`<p class="sessrisk">Your changes on quote ${qno()} (${esc(w)}) weren't saved. The quote opens as it was last saved.</p>`:""}</div>
      <div class="dlgbtns"><button type="button" class="dbtn yes" data-sess="in">Sign in again</button></div></div>`;
    wrap.querySelector(".dbtn.yes").focus(); window.__sessLost=d; }
  wrap.addEventListener("click",e=>{ const b=e.target.closest("[data-sess]"); if(!b) return; const a=b.dataset.sess;
    if(a==="stay"){ close(); }
    else if(a==="save"){ close(); q("#saveBtn")?.click(); if(typeof barToast==="function") setTimeout(()=>barToast("Saved, and you're still signed in",`Quote ${qno()} is saved to M3.`),50); }
    else if(a==="out"){ close(); if(typeof openLogoutDialog==="function") openLogoutDialog(); }
    else if(a==="in"){ close(); if(window.__sessLost&&typeof discardChanges==="function") discardChanges();
      if(typeof barToast==="function") barToast("Signed in again",window.__sessLost?`Quote ${qno()} reloaded as it was last saved.`:"You're back where you were."); } });
  wrap.addEventListener("keydown",e=>{ if(e.key==="Escape"&&wrap.querySelector("[data-sess=stay]")){ e.preventDefault(); close(); }
    if(e.key==="Tab"){ const f=[...wrap.querySelectorAll("button")]; const i=f.indexOf(document.activeElement); if(e.shiftKey&&i<=0){ e.preventDefault(); f.at(-1).focus(); } else if(!e.shiftKey&&i===f.length-1){ e.preventDefault(); f[0].focus(); } } });
  const anchor=q("#protoHide");
  if(anchor){ const s=document.createElement("span"); s.className="sessdemo";
    s.innerHTML=`<button type="button" class="pbtn" id="sessWarn" title="v5 only: production's 28-minute inactivity warning, redesigned. Make a change on the quote first to see the unsaved version.">Session ending</button>
      <button type="button" class="pbtn" id="sessOut" title="v5 only: what the SC sees after the 30-minute sign-out.">Signed out</button>`;
    anchor.before(s); q("#sessWarn").onclick=warn; q("#sessOut").onclick=signedOut; }
  window.qomSessionWarn=warn;
})();
</script>
<script>
/* Faster dates and short dropdowns (Sam, Dec 9; PostHog Nov 9 to Dec 9 on production's quote page: about 13,000 date-picker clicks and
   19,000 on dropdowns). Dates: the Requested Delivery Date, Est. Conv. Date and each line's RDD take typed shortcuts ("12/19", "dec 19",
   "+2w", "+30", "tomorrow") and show quick picks on focus; the calendar stays. Dropdowns of two or three options in Details are one-click
   choices; the hidden select keeps v2's own listeners. Production's date fields are Angular Material datepickers; its selects mat-selects. */
(()=>{
  const q=s=>document.querySelector(s), MON=["jan","feb","mar","apr","may","jun","jul","aug","sep","oct","nov","dec"];
  const today=()=>{ const d=new Date(); d.setHours(0,0,0,0); return d; };
  const fmt=d=>`${String(d.getMonth()+1).padStart(2,"0")}/${String(d.getDate()).padStart(2,"0")}/${d.getFullYear()}`;
  const nice=d=>d.toLocaleDateString("en-US",{month:"short",day:"numeric",...(d.getFullYear()!==today().getFullYear()?{year:"numeric"}:{})});
  const addD=(n)=>{ const d=today(); d.setDate(d.getDate()+n); return d; };
  const eom=(k)=>{ const t=today(); return new Date(t.getFullYear(),t.getMonth()+1+k,0); };
  const future=(m,dd,y)=>{ let d=new Date(y??today().getFullYear(),m,dd); if(y==null&&d<today()) d=new Date(today().getFullYear()+1,m,dd); return d; };
  function parse(raw){ const s=String(raw||"").trim().toLowerCase().replace(/\s+/g," "); if(!s) return null; let m;
    if(s==="today") return today(); if(s==="tomorrow"||s==="tmrw") return addD(1);
    if((m=/^\+(\d{1,3}) ?(d|day|days|w|wk|week|weeks|m|mo|month|months)?$/.exec(s))){ const n=+m[1], u=(m[2]||"d")[0];
      if(u==="m"){ const d=today(); d.setMonth(d.getMonth()+n); return d; } return addD(u==="w"?n*7:n); }
    if((m=/^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2}|\d{4}))?$/.exec(s))){ const y=m[3]?(m[3].length===2?2000+ +m[3]:+m[3]):null; const d=future(+m[1]-1,+m[2],y); return d.getMonth()===+m[1]-1?d:null; }
    if((m=/^([a-z]{3})[a-z]* (\d{1,2})(?:,? (\d{4}))?$/.exec(s))||(m=/^(\d{1,2}) ([a-z]{3})[a-z]*(?:,? (\d{4}))?$/.exec(s))){
      const mon=isNaN(+m[1])?m[1]:m[2], day=isNaN(+m[1])?+m[2]:+m[1], i=MON.indexOf(mon); if(i<0) return null; const d=future(i,day,m[3]?+m[3]:null); return d.getMonth()===i?d:null; }
    return null; }
  const SEL='#ptForm input[data-tf="rdd"],#ptForm input[data-tf="conv"],input[data-sf="rdd"]';
  const picks=()=>[["In 2 weeks",addD(14)],["In 30 days",addD(30)],["End of this month",eom(0)],["End of next month",eom(1)]];
  const pop=document.createElement("div"); pop.className="dqp"; pop.hidden=true; pop.setAttribute("role","listbox"); document.body.appendChild(pop); let cur=null;
  let quiet=0; function set(inp,d){ quiet=Date.now()+400; inp.value=fmt(d); inp.dispatchEvent(new Event("input",{bubbles:true})); inp.dispatchEvent(new Event("change",{bubbles:true})); }
  function hide(){ pop.hidden=true; cur?.removeAttribute("aria-expanded"); cur=null; }
  function show(inp){ cur=inp; const lab=inp.closest(".pf")?.querySelector("label")?.textContent.replace(" *","")||inp.getAttribute("aria-label")||"date";
    pop.setAttribute("aria-label",`Quick picks for ${lab}`); inp.setAttribute("aria-expanded","true");
    pop.innerHTML=picks().map(([l,d],i)=>`<button type="button" role="option" tabindex="-1" data-qd="${i}"><span>${l}</span><b>${nice(d)}</b></button>`).join("")
      +`<p class="dqhint">Or type a date: 12/19, dec 19, +2w</p>`;
    const r=(inp.closest(".pf-box")||inp.closest(".sf")||inp).getBoundingClientRect();
    pop.style.left=Math.min(r.left,innerWidth-pop.offsetWidth-8)+scrollX+"px"; pop.style.top=r.bottom+4+scrollY+"px"; pop.style.minWidth=Math.max(232,Math.min(r.width,320))+"px"; pop.hidden=false;
    const pr=pop.getBoundingClientRect(); if(pr.bottom>innerHeight-72) pop.style.top=r.top-pr.height-4+scrollY+"px"; }
  document.addEventListener("focusin",e=>{ const t=e.target; if(t.matches?.(SEL)&&!t.readOnly&&!t.disabled){ if(Date.now()>quiet) show(t); } else if(!pop.contains(t)) hide(); });
  document.addEventListener("mousedown",e=>{ const b=e.target.closest(".dqp [data-qd]"); if(b){ e.preventDefault(); const inp=cur; set(inp,picks()[+b.dataset.qd][1]); hide(); inp?.isConnected&&inp.focus(); }
    else if(!pop.hidden&&!e.target.closest(".dqp")&&e.target!==cur) hide(); });
  document.addEventListener("click",e=>{ if(e.target.closest("[data-tfcal],[data-cal]")) hide(); },true);
  document.addEventListener("keydown",e=>{ const t=e.target;
    if(t.matches?.(SEL)){ if(e.key==="Enter"){ const d=parse(t.value); if(d){ e.preventDefault(); set(t,d); hide(); } }
      else if(e.key==="ArrowDown"&&!pop.hidden){ e.preventDefault(); pop.querySelector("button").focus(); } else if(e.key==="Escape"&&!pop.hidden){ e.stopPropagation(); hide(); } return; }
    if(pop.contains(t)){ const it=[...pop.querySelectorAll("button")], i=it.indexOf(t);
      if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); const j=i+(e.key==="ArrowDown"?1:-1); (j<0?cur:it[Math.min(j,it.length-1)]).focus(); }
      else if(e.key==="Enter"||e.key===" "){ e.preventDefault(); const inp=cur; set(inp,picks()[i][1]); hide(); inp?.isConnected&&inp.focus(); }
      else if(e.key==="Escape"||e.key==="Tab"){ e.preventDefault(); const inp=cur; hide(); inp?.focus(); } } },true);
  document.addEventListener("focusout",e=>{ const t=e.target; if(!t.matches?.(SEL)&&!pop.contains(t)) return;
    setTimeout(()=>{ const a=document.activeElement; if(!pop.contains(a)&&!(a&&a.matches?.(SEL))) hide(); },0); if(!t.matches?.(SEL)) return; const v=t.value.trim(); if(!v||/^\d{2}\/\d{2}\/\d{4}$/.test(v)) return;
    const d=parse(v); if(d&&fmt(d)!==v) set(t,d); });
  addEventListener("scroll",()=>{ if(!pop.hidden&&cur) show(cur); },true); addEventListener("resize",hide);

  /* two or three options: one click, not open-then-pick */
  function segs(){ const f=q("#ptForm"); if(!f) return;
    f.querySelectorAll(".pf-box > select[data-tf]").forEach(sel=>{ const opts=[...sel.options].filter(o=>o.value&&!o.disabled&&!o.hidden); if(opts.length<2||opts.length>3||sel.disabled) return;
      const box=sel.parentElement, pf=box.closest(".pf"), lab=pf.querySelector("label"), req=sel.getAttribute("aria-required")==="true";
      lab.id=lab.id||"lab-"+sel.id; lab.removeAttribute("for"); box.hidden=true;
      const g=document.createElement("div"); g.className="pf-seg"; g.setAttribute("role","radiogroup"); g.setAttribute("aria-labelledby",lab.id); if(req) g.setAttribute("aria-required","true");
      const draw=()=>{ g.innerHTML=opts.map((o,i)=>{ const on=sel.value===o.value; return `<button type="button" role="radio" aria-checked="${on}" tabindex="${on||(!sel.value&&i===0)?0:-1}" data-seg="${i}">${on?'<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5"/></svg>':""}${o.textContent}</button>`; }).join(""); };
      const pick=(i,focus)=>{ const v=opts[i].value; sel.value=(!req&&sel.value===v)?"":v; sel.dispatchEvent(new Event("input",{bubbles:true})); sel.dispatchEvent(new Event("change",{bubbles:true}));
        if(typeof S!=="undefined") S.dirty=true; draw(); if(focus) g.querySelector(`[data-seg="${i}"]`)?.focus(); };
      g.addEventListener("click",e=>{ const b=e.target.closest("[data-seg]"); if(b) pick(+b.dataset.seg,true); });
      g.addEventListener("keydown",e=>{ const b=e.target.closest("[data-seg]"); if(!b) return; const n=opts.length, i=+b.dataset.seg;
        if(["ArrowRight","ArrowDown","ArrowLeft","ArrowUp"].includes(e.key)){ e.preventDefault(); pick((i+(e.key==="ArrowRight"||e.key==="ArrowDown"?1:-1)+n)%n,true); } });
      draw(); box.after(g); }); }
  if(typeof renderPTab==="function"){ const R=renderPTab; window.renderPTab=renderPTab=function(){ if(cur&&q("#ptForm")?.contains(cur)) hide(); const r=R.apply(this,arguments); segs(); return r; }; }
  window.qomParseDate=parse;
})();
</script>
<script>
/* Payments tool (Sam, Dec 9): production's Admin: Calculations (behind QUOTE_CALCULATIONS; sp-fe modules/quote-calculations:
   calculation-summary and quote-line-details) and Communications (client-communications: Payment logs and Emails logs) as one
   tool, since the proposal has no page tabs. Same facts, the answer first: what the client owes and how it was worked out, then the
   calculation (production's Payment breakdown and Client terms, folded), deposit by line (folded), and payments and emails as one
   timeline. Kelli (Nov 25): few use Calculations, Communications only holds payment logs, SCs are asked about balances most.
   Mock: 50% deposit on products (AVADEP), Visa ending 4242, example.com addresses; follows the demo bar's Deposit select. */
(()=>{
  const q=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const m=n=>"$"+Number(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
  const PAYIC='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></svg>';
  const tools=q(".ptools"), fold=q("#ptFold");
  if(tools){ const a=document.createElement("a"); a.href="#"; a.className="ptab ptool"; a.dataset.ptab="7"; a.innerHTML=`${PAYIC}<span>Payments</span>`;
    tools.insertBefore(a,fold?.previousElementSibling?.classList.contains("ptsep")?fold.previousElementSibling:fold); }
  PT_NAMES[7]="Payments";
  const sc=()=>(TF.sc||"Samantha Havas").split(" · ")[0], scMail=()=>sc().toLowerCase().replace(/[^a-z]+/g,".")+"@example.com";
  const client=()=>{ const s=String(TF.shipto||TF.billto||""); const [n,e]=s.split(" · "); return {n:n||"the client",e:e&&e.includes("@")?e:"client@example.com"}; };
  const lines=()=>{ const out=[]; (S.quote?.rooms||[]).forEach(r=>r.lines.forEach(l=>{ const p=(typeof CAT!=="undefined"?CAT.find(x=>x.sku===l.sku):null)||{}; out.push({room:r.name,sku:l.sku,name:p.name||l.sku,qty:l.qty,unit:l.unit,tot:l.qty*l.unit,cdd:l.cdd||""}); })); return out; };
  const pct=()=>S.view==="commercial"?0.3:0.5, pft=()=>S.view==="commercial"?"RDDDEP":"AVADEP";
  const D=s=>{ const d=new Date(s); return isNaN(d)?s:d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}); };
  function data(){ const O=window.qomOrd||{pay:"none"}, L=lines(), sub=L.reduce((a,l)=>a+l.tot,0);
    const F=typeof footState==="function"?footState():{}, fr=F.done&&typeof mockFreight==="function"?mockFreight():0, tx=F.done&&typeof mockTax==="function"?mockTax():(typeof estTax==="function"&&L.length?estTax():0);
    const nc=!!O.nc, dep=nc?0:Math.round(sub*pct()*100)/100, total=nc?0:sub+fr+tx, paid=!nc&&O.pay&&O.pay!=="none", bal=Math.max(0,total-dep);
    return {O,L,sub,fr,tx,dep,total,paid,bal,nc,frDone:!!F.done}; }
  function timeline(d){ const c=client(), ev=[];
    if(d.paid){ ev.push({k:"pay",when:`${D(d.O.paidDate)}, ${d.O.paidTime||""}`,t:`Deposit paid, ${m(d.dep)}`,s:"Visa ending 4242 · Card",f:{"Usage type":"Deposit","Payment type":"Card","Payment method":"Visa •••• 4242","Status":"Active"}});
      ev.push({k:"mail",when:D(d.O.paidDate),t:"Deposit receipt emailed",s:`To ${c.e}`,f:{"Event type":"Deposit paid","Template":"Deposit receipt","Client email":c.e,"Sales consultant email":scMail()}}); }
    if(d.L.length&&!d.nc) ev.push({k:"mail",when:"Nov 20, 2026",t:"Quote sent with a payment link",s:`To ${c.e}`,f:{"Event type":"Quote sent","Template":"Quote with payment link","Client email":c.e,"Sales consultant email":scMail()}});
    return ev; }
  PT_FORMS[7]=()=>{ const d=data(), c=client(); if(!d.L.length) return `<div class="pay"><p class="payempty">No products yet, so nothing is owed. The deposit and balance show here once the quote has lines.</p></div>`;
    const terms=S.view==="commercial"?"Net 30":"Deposit", rank="C", ctype=S.view==="commercial"?"Commercial (Trade)":"Residential (Homeowner)";
    const head=d.nc?`<div class="payrow"><span>Charge</span><b>${m(0)}</b><small>At no charge, so nothing is collected.</small></div>`
      :`<div class="payrow"><span>Deposit${d.paid?", paid":""}</span><b>${m(d.dep)}</b><small>${d.paid?`Paid ${D(d.O.paidDate)} by Visa ending 4242`:`Due when ${esc(c.n)} accepts the quote`}</small></div>
        <div class="payrow"><span>Balance</span><b>${m(d.bal)}</b><small>${d.frDone?"":"Before freight. "}Charged to the saved card when the order is ready to ship, or emailed as a payment link</small></div>
        <div class="payrow total"><span>Total</span><b>${m(d.total)}</b><small>${d.frDone?"Products, freight and tax":"Products and estimated tax. Freight not calculated yet"}</small></div>`;
    const why=d.nc?"":`<p class="paywhy"><b>Why ${Math.round(pct()*100)}%:</b> ${esc(ctype)} client, rank ${rank}, payment fulfillment terms ${pft()} (deposit, then the balance ${pft().startsWith("AVA")?"when the order is available":"by the requested delivery date"}).</p>`;
    const rows=(o)=>Object.entries(o).map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
    const calc=`<details class="paydet"><summary>Show the calculation</summary>
      <h4>Payment breakdown</h4><dl class="paydl">${rows({"Product deposit %":Math.round(pct()*100)+"%","Product subtotal":m(d.sub),...(d.fr?{"Freight":m(d.fr)}:{}),...(d.tx?{"Tax":m(d.tx)+(d.frDone?"":" estimated")}:{})})}</dl>
      <h4>Client terms</h4><dl class="paydl">${rows({"Client type":ctype,"Client highest rank":rank,"Client payment terms":terms,"Payment fulfillment terms":pft()})}</dl>
      <p class="paynote">Production also shows the payment fulfillment terms matrix as an image here.</p></details>`;
    const per=`<details class="paydet"><summary>Deposit by line <span class="paycnt">${d.L.length}</span></summary><ul class="payls">${d.L.map(l=>`<li><span class="payln"><b>${esc(l.sku)}</b> ${l.qty} × ${m(l.unit)} = ${m(l.tot)}</span><span class="paysub">${d.nc?"No charge":`Deposit ${Math.round(pct()*100)}% ${m(Math.round(l.tot*pct()*100)/100)}`}${l.cdd?` · Balance due ${esc(D(l.cdd))}`:""}</span></li>`).join("")}</ul></details>`;
    const ev=timeline(d);
    const tl=`<h3 class="payh">Payments and emails</h3>${ev.length?`<ol class="paytl">${ev.map(e=>`<li class="${e.k}"><span class="paydot" aria-hidden="true"></span><div><b>${esc(e.t)}</b><small>${esc(e.when)} · ${esc(e.s)}</small>
        <details class="payev"><summary>Details<span class="sr"> for ${esc(e.t)}</span></summary><dl class="paydl">${rows(e.f)}</dl></details></div></li>`).join("")}</ol>`
      :`<p class="payempty">No payments or emails yet. They show here once you send the quote.</p>`}`;
    return `<div class="pay"><p class="payintro">What the client pays and when, and what they've paid.</p><div class="paysum">${head}</div>${why}${d.nc?"":calc+per}${tl}</div>`; };
  /* repaint when the Deposit select or View changes while Payments is open */
  document.addEventListener("change",e=>{ if(S.ptab===7&&e.target.closest("#protoBar")) setTimeout(()=>renderPTab(),0); });
  /* Full breakdown answers what the client pays now and later too (Sam, Dec 9): Deposit at acceptance and Balance at shipping under the total */
  if(typeof renderSend==="function"){ const RS=renderSend; window.renderSend=renderSend=function(){ const r=RS.apply(this,arguments); const t=q("#totals"); if(!t) return r;
    const h=q("#spBdTitle"); if(h&&!q("#bdIntro")) h.insertAdjacentHTML("afterend",'<p class="bdintro" id="bdIntro">What the quote costs.</p>');
    const d=data(); if(!d.L.length||d.nc) return r;
    t.insertAdjacentHTML("beforeend",`<hr class="bdpay"><span></span><span class="lb">Deposit${d.paid?", paid":" at acceptance"}</span><span class="v">${m(d.dep)}<small class="bdsub">${d.paid?`Paid ${D(d.O.paidDate)}`:`${Math.round(pct()*100)}% of products`}</small></span><span class="lb">Balance at shipping</span><span class="v">${m(d.bal)}<small class="bdsub"><button type="button" class="paybd" data-paygo>How it's worked out</button></small></span>`);
    return r; }; }
  document.addEventListener("click",e=>{ if(!e.target.closest("[data-paygo]")) return; if(typeof setPTab==="function"){ if(window.P) P.fold=false; setPTab(7); } });
})();
/* The left pane fits the window under the tool tabs (Sam, Dec 9: "I scroll the left panel down to a certain place, then have to
   scroll the page"). v2 sizes each pane from the work area's top, but with the tabs on top the tab row sits above the left pane
   inside the work area, so that pane ran the row's height (52px) under the footer bar and the page scrolled too. This measures how
   far the visible left pane starts below the work area and the CSS takes it off; it runs whenever v2 refits the panes. */
(function(){
  const set=()=>{ const w=document.getElementById("work"), p=["ptView","searchPane"].map(i=>document.getElementById(i)).find(e=>e&&e.offsetParent);
    const off=w&&p&&document.body.classList.contains("pt-top")?Math.max(0,Math.round(p.getBoundingClientRect().top-w.getBoundingClientRect().top)):0;
    document.documentElement.style.setProperty("--pt-left-off",off+"px"); };
  const f0=window.fitPanes; if(typeof f0==="function") window.fitPanes=function(){ const r=f0.apply(this,arguments); set(); return r; };
  new ResizeObserver(set).observe(document.body); addEventListener("resize",set); set();
})();
</script>
<script>
/* The prototype controls, tidied (Sam, Dec 9): 30 controls had grown into six unordered rows (268px at 1440). Now one row with what's
   changed most (Scenario, View, Signed in as), then "All controls", which opens them in groups: Quote page, Quotes
   list, App, Design trials. The controls themselves are moved, not copied, so every listener stays. Open or closed is remembered. */
(()=>{
  const bar=document.querySelector("#protoBar"); if(!bar) return;
  const G=[["Quote page",["#extBlk",".orddemo","#qldMode","#simSpec"]],
           ["Quote lines",["#crSim"]],
           ["Quotes list",["#qlxOn","#qlxPages","#qlxTri","#qlxData"]],
           ["App",["#propNew",".ntdemo",".sessdemo"]],
           ["Design trials",["#propOn","#spSkin"]]];
  const top=e=>{ while(e&&e.parentElement!==bar&&e.parentElement) e=e.parentElement; return e&&e.parentElement===bar?e:null; };
  function build(){ if(bar.dataset.tidy) return;
    if(!["#scenario","#qlxRole","#qldMode","#sessWarn"].every(s=>bar.querySelector(s))) return; /* wait for every layer's controls */
    bar.dataset.tidy="1";
    /* always on now (Sam, Dec 9: "they should just be in the default view"): switched on if a browser had them off, then their switches go */
    ["#qlxCom","#qlxTot","#tnOn","#qlxBronze","#warmOn","#riskDemo","#conceptRP"].forEach(s=>{ const i=bar.querySelector(s); if(!i) return;
      if(s==="#conceptRP"){ /* on without v2's #concept-required-parts address, and kept on when the hash changes */
        const on=()=>{ if(typeof CR!=="undefined"&&!CR.on){ CR.on=true; i.checked=true; renderQuote(); renderResults(); } }; on(); addEventListener("hashchange",()=>setTimeout(on,0)); }
      else if(!i.checked){ i.checked=true; i.dispatchEvent(new Event("change",{bubbles:true})); }
      const l=i.closest("label"); if(l) l.classList.add("pbdead"); });
    const note=bar.querySelector(".protonote"), hide=bar.querySelector("#protoHide");
    const lay=[...bar.children].find(c=>c.tagName==="SPAN"&&/^Layout:/.test(c.textContent.trim())); lay?.remove(); bar.querySelector(".seg")&&top(bar.querySelector(".seg"))?.classList.add("pbdead");
    const row=document.createElement("div"); row.className="pbrow";
    const panel=document.createElement("div"); panel.className="pbpanel"; panel.id="pbPanel";
    const used=new Set([note,hide]);
    const prim=["#scenario","#view","#qlxRole"].map(s=>top(bar.querySelector(s))).filter(Boolean); prim.forEach(e=>used.add(e));
    G.forEach(([name,sels])=>{ const els=[...new Set(sels.map(s=>top(bar.querySelector(s))).filter(Boolean))].filter(e=>!e.classList.contains("pbdead")); if(!els.length) return; els.forEach(e=>used.add(e));
      const g=document.createElement("section"); g.className="pbgrp"; g.innerHTML=`<h3>${name}</h3>`; els.forEach(e=>g.append(e)); panel.append(g); });
    const rest=[...bar.children].filter(c=>!used.has(c)&&!c.classList.contains("pbdead")&&c.offsetParent!==null);
    if(rest.length){ const g=document.createElement("section"); g.className="pbgrp"; g.innerHTML="<h3>Other</h3>"; rest.forEach(e=>g.append(e)); panel.append(g); }
    const tog=document.createElement("button"); tog.type="button"; tog.className="pbtn pbtog"; tog.setAttribute("aria-controls","pbPanel");
    const sp=document.createElement("span"); sp.className="pbsp";
    hide.setAttribute("aria-label","Hide prototype controls"); hide.textContent="Hide"; row.append(note,...prim,sp,tog,hide); bar.prepend(row); row.after(panel);
    let open=false; try{ open=localStorage.getItem("qom-v5-protopanel")==="open"; }catch(e){}
    const set=o=>{ open=o; panel.hidden=!o; tog.setAttribute("aria-expanded",String(o)); tog.textContent=o?"Fewer controls":"All controls"; try{ localStorage.setItem("qom-v5-protopanel",o?"open":"closed"); }catch(e){} dispatchEvent(new Event("resize")); };
    tog.addEventListener("click",()=>set(!open)); set(open); }
  build(); addEventListener("DOMContentLoaded",()=>setTimeout(build,0)); addEventListener("load",build);
})();
</script>
