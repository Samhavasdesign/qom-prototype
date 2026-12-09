<script>
/* ==== v5 (Nov 25): notifications, the top bar's bell. Behaves as production's (sp-fe nav-bar and notifications component,
   and sp-ux-service's inbox), in v5's styles:
   - One inbox per user: the last 30 days, at most 12, newest first. The copy is QOM's own per type (the payload has no title).
   - The bell shows a count of unread ones. Opening it marks them all read, so the count goes at once; the unread dots stay
     until the panel closes, so you can see which are new.
   - A row opens what it's about: the quote (created, duplicated, freight calculated, prepayment), the import page (imports),
     or, for a freight failure, a dialog with M3's reason. The other types aren't clickable.
   - Hover or focus shows a delete button; deleting updates the count too (production's badge misses it).
   - A new notification shakes the bell and adds to the count (production does this only for some types).
   Changed from today, on purpose: an empty state instead of a disabled bell, an outcome icon (done or failed) in place of the
   read tick, and dates written out ("Nov 25, 2026 · 2:08 PM"). Mock data only; demo-bar "Notifications" sets the list.
   Dec 4 (Sam): three more types from the Quotes list's Needs your attention (Paid, order held; expiring or just expired; Est.
   conversion date over 14 days past), with an amber icon for a risk and the project after the quote number. */
(function(){
const q=s=>document.querySelector(s);
const bell=q("#tnBell"), badge=q("#tnBadge"), wrap=q(".tnav-bell"); if(!bell||!wrap) return;
const BUILT="6000024967";
/* production's copy per type (notifications.component.ts); go: "quote" | "import" | "freightfail" | null */
const T={
  quote_created:   {m:"The quote has been successfully created.",        ok:true,  go:"quote"},
  quote_dup:       {m:"The quote has been successfully duplicated.",     ok:true,  go:"quote"},
  quote_updated:   {m:"The quote has been successfully updated.",        ok:true,  go:null},
  quote_upd_fail:  {m:"An error occurred while updating the quote.",     ok:false, go:null},
  freight_ok:      {m:"Freight cost has been successfully calculated for", ok:true, go:"quote"},
  freight_fail:    {m:"An error occurred when calculating the freight cost.", ok:false, go:"freightfail"},
  docs_ok:         {m:"Document has been successfully created for",      ok:true,  go:null},
  import_done:     {m:"Client import has been completed.",               ok:true,  go:"import"},
  /* Needs your attention (Sam, Dec 4): the list's three triage reasons (quotes-list.js attnTri) as events, so the SC hears about them
     without opening the list. QOM sends none of these today. lv: the icon's colour, by the Design Audit (red blocks, amber is a risk);
     sr: what screen readers hear in place of "Done" or "Failed". m can be a function of the notification (n: days, why, link) */
  att_held:        {m:x=>`The client paid, but M3 didn’t create the order (${x.why||"credit hold"}). The quote is read-only until your CSS releases the order in M3.`, lv:"bad", sr:"Needs attention: ", go:"quote"},
  att_exp_soon:    {m:x=>x.link?`This quote expires in ${dys(x.n)}, and the client’s payment link stops working then. Refresh it before it expires.`:`This quote expires in ${dys(x.n)}. Refresh it before it expires.`, lv:"warn", sr:"Needs attention: ", go:"quote"},
  att_expired:     {m:x=>x.link?"This quote expired today, so the client’s payment link no longer works. Refresh the quote and send a new link.":"This quote expired today. Changes won’t save until it’s refreshed.", lv:x=>x.link?"bad":"warn", sr:"Needs attention: ", go:"quote"},
  att_conv:        {m:x=>`The Est. conversion date passed ${dys(x.n)} ago. Update it or the pipeline status.`, lv:"warn", sr:"Needs attention: ", go:"quote"},
};
const dys=n=>`${n} ${n===1?"day":"days"}`;
const msgOf=x=>{ const m=T[x.t].m; return typeof m==="function"?m(x):m; };
const lvOf=x=>{ const k=T[x.t], l=typeof k.lv==="function"?k.lv(x):k.lv; return l||(k.ok?"ok":"bad"); };
const d=(day,h,mi)=>new Date(2026,10,day,h,mi);
const SEED=()=>[
  {id:7,t:"freight_ok",   q:BUILT,        at:d(25,14,8),  read:false},
  {id:6,t:"docs_ok",      q:"6000024922", at:d(25,11,42), read:false},
  {id:5,t:"freight_fail", q:"6000024756", at:d(24,16,15), read:true, why:"No carrier service covers the delivery ZIP code."},
  {id:4,t:"quote_upd_fail",q:BUILT,       at:d(24,9,40),  read:true},
  {id:3,t:"import_done",  q:"",           at:d(21,17,2),  read:true},
  {id:2,t:"quote_created",q:BUILT,        at:d(20,9,39),  read:true},
  {id:1,t:"quote_dup",    q:"6000024922", at:d(18,15,20), read:true},
];
/* Needs your attention, as notifications (Sam, Dec 4). Read from the list's own flags (window.qomAttention, quotes-list.js) so the bell
   and the list name the same quotes: your open quotes with Paid, order held; expiring in the next 14 days or expired in the last 14;
   or an Est. conversion date over 14 days past. Each is written as the moment it happened, at the time a daily check would have sent
   it (7:00 AM; the held order at the time M3 turned it down): expiry 14 days before, 3 days before and on the day; the conversion
   date 14 days after it passed. Only the latest of each shows. Held orders unread, and the first expiry; at most 2 expiry and 2
   conversion-date notices. The list's mock has no conversion date or payment link to flag, so made-up quotes fill those in. Mock "now": Nov 25, 2026, 8:00 AM */
const NOWD=new Date(2026,10,25,8,0), TODAY=new Date(2026,10,24);
const pdx=s=>s&&s.length>=10?new Date(+s.slice(6,10),+s.slice(0,2)-1,+s.slice(3,5)):null;
const addD=(t,n,h,mi)=>{ const r=new Date(t); r.setDate(r.getDate()+n); r.setHours(h||0,mi||0,0,0); return r; };
const tmx=(t,s)=>{ const m=/(\d+):(\d+)\s*(AM|PM)/.exec(s||""); if(!m) return addD(t,0,9,0); return addD(t,0,(+m[1]%12)+(m[3]==="PM"?12:0),+m[2]); };
function attnSeed(){ let L=[]; try{ L=window.qomAttention?.list()||[]; }catch(e){ L=[]; }
  const out=[]; let ne=0, nc=0, id=100;
  L.forEach(({x,a})=>{ if(!a) return; const l=a.l||"", p=x.proj||x.desc||"", link=!!x.sent;
    if(/^Paid, order (held|not created)/.test(l)){ const pay=x.pay||(x.built&&window.qomOrd?{date:window.qomOrd.paidDate,time:window.qomOrd.paidTime}:null), d0=pdx(pay?.date);
      out.push({id:id++,t:"att_held",q:x.id,p,why:"credit hold",at:d0?tmx(d0,pay.time):addD(NOWD,-1,16,18),read:false}); return; }
    const e=pdx(x.exp);
    if(e&&/Expir|Payment link/.test(l)&&ne<2){ const fires=[addD(e,-14,7),addD(e,-3,7),addD(e,0,7)].filter(f=>f<=NOWD), f=fires[fires.length-1]; if(!f) return;
      const n=Math.round((e-addD(f,0))/864e5); out.push({id:id++,t:n?"att_exp_soon":"att_expired",q:x.id,p,n,link,at:f,read:ne>0}); ne++; return; }
    const c=pdx(x.conv);
    if(c&&/^Conv\. date passed/.test(l)&&nc<2&&(TODAY-c)/864e5>14){ const f=addD(c,14,7); if(f>NOWD) return;
      out.push({id:id++,t:"att_conv",q:x.id,p,n:14,at:f,read:true}); nc++; } });
  /* the list's flags weren't there to read: the held order and the expiring quote the list shows by default */
  if(!out.length) out.push(
    {id:id++,t:"att_held",    q:"6000024756",p:"Maple Row townhouse",why:"credit hold",at:d(23,16,18),read:false},
    {id:id++,t:"att_exp_soon",q:BUILT,p:"Henry bar and club house",n:14,link:false,at:d(15,7,0),read:false});
  /* the list's mock has no Mine quote with these, so made-up ones (numbers no list row uses; a click toasts as for any unbuilt quote):
     a conversion date over 14 days past, and a payment link out on an expiring and an expired quote */
  const has=f=>out.some(f);
  if(!has(x=>x.t==="att_conv")) out.push({id:id++,t:"att_conv",q:"6000024702",p:"Bellwether loft",n:14,at:d(22,7,0),read:true});
  if(!has(x=>x.t==="att_exp_soon"&&x.link)) out.push({id:id++,t:"att_exp_soon",q:"6000024698",p:"Cedar Hill guest house",n:3,link:true,at:d(25,7,0),read:true});
  if(!has(x=>x.t==="att_expired"&&x.link)) out.push({id:id++,t:"att_expired",q:"6000024694",p:"Sutton Place kitchen",link:true,at:d(19,7,0),read:true});
  return out; }
let ATT=attnSeed();
const ALLSEED=()=>[...SEED(),...ATT.map(x=>({...x}))].sort((m,n)=>n.at-m.at).slice(0,12);
let N=ALLSEED(), nextId=8, open=false;
const MO=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const when=t=>`${MO[t.getMonth()]} ${t.getDate()}, ${t.getFullYear()} · ${((t.getHours()+11)%12)+1}:${String(t.getMinutes()).padStart(2,"0")} ${t.getHours()<12?"AM":"PM"}`;
const IC_OK=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="m8 12.5 2.8 2.8L16.5 9.5"/></svg>`;
const IC_BAD=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M12 7.5v5.5M12 16.5h.01"/></svg>`;
/* a risk (amber): Lucide's triangle-alert, the line alerts' icon */
const IC_WARN=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/></svg>`;
const IC_DEL=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>`;
const IC_BELL=`<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg>`;
const panel=document.createElement("div"); panel.className="tnmenu tnnotif"; panel.id="tnNotif"; panel.setAttribute("role","dialog"); panel.setAttribute("aria-label","Notifications"); panel.hidden=true;
wrap.append(panel);
const live=document.createElement("div"); live.className="sr"; live.setAttribute("aria-live","polite"); wrap.append(live);
function setBadge(){ const n=N.filter(x=>!x.read).length; badge.hidden=!n; badge.textContent=n>9?"9+":n;
  bell.setAttribute("aria-label",n?`Notifications, ${n} unread`:"Notifications"); bell.title=n?`${n} unread notification${n>1?"s":""}`:"Notifications"; }
function render(){
  const rows=N.map(x=>{ const k=T[x.t], go=k.go, msg=msgOf(x), lv=lvOf(x), label=`${msg}${x.q?` Quote ${x.q}`:""}`;
    const body=`<span class="nic ${lv}">${lv==="ok"?IC_OK:lv==="warn"?IC_WARN:IC_BAD}<span class="sr">${k.sr||(k.ok?"Done: ":"Failed: ")}</span></span>
      <span class="ntx"><span class="nwhen">${x.fresh?`<i class="ndot" aria-hidden="true"></i><span class="sr">New, </span>`:""}${when(x.at)}</span>
      <span class="nmsg">${esc(msg)}</span>${x.q?`<span class="nq">#&nbsp;${x.q}${x.p?` · ${esc(x.p)}`:""}</span>`:""}</span>`;
    return `<li class="nrow${x.fresh?" fresh":""}" data-n="${x.id}">${go?`<button type="button" class="nmain" data-go="${go}" title="${go==="quote"?"Open quote "+x.q:go==="import"?"Open the import":"See why"}">${body}</button>`:`<div class="nmain" tabindex="-1">${body}</div>`}
      <button type="button" class="ndel" data-del="${x.id}" aria-label="Delete notification: ${label}" title="Delete">${IC_DEL}</button></li>`; }).join("");
  panel.innerHTML=`<div class="nhead"><h2>Notifications</h2><span>Last 30 days</span></div>`+
    (N.length?`<ul class="nlist">${rows}</ul>`:`<div class="nempty">${IC_BELL}<b>No notifications</b><span>Quote, freight and import updates from the last 30 days show here.</span></div>`); }
function openP(){ if(open) return; q("#tnMenu")&&!q("#tnMenu").hidden&&document.body.click();
  N.forEach(x=>{ x.fresh=!x.read; x.read=true; }); /* production marks all read as the menu opens (one PATCH each) */
  setBadge(); render(); panel.hidden=false; open=true; bell.setAttribute("aria-expanded","true");
  (panel.querySelector(".nmain[data-go],.ndel")||panel).focus?.(); }
function closeP(focus){ if(!open) return; open=false; panel.hidden=true; bell.setAttribute("aria-expanded","false"); N.forEach(x=>x.fresh=false); if(focus) bell.focus(); }
bell.addEventListener("click",ev=>{ ev.stopPropagation(); open?closeP():openP(); });
document.addEventListener("click",ev=>{ if(!ev.target.closest(".tnav-bell")&&!ev.target.closest("#tnFfDlg")) closeP(); });
panel.addEventListener("keydown",ev=>{ if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); closeP(true); return; }
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ const items=[...panel.querySelectorAll("button")], i=items.indexOf(document.activeElement); if(!items.length) return;
    ev.preventDefault(); items[(i+(ev.key==="ArrowDown"?1:-1)+items.length)%items.length].focus(); } });
panel.addEventListener("click",ev=>{ ev.stopPropagation();
  const del=ev.target.closest("[data-del]");
  if(del){ const id=+del.dataset.del, li=del.closest(".nrow"), nxt=li.nextElementSibling||li.previousElementSibling;
    N=N.filter(x=>x.id!==id); setBadge(); li.remove(); live.textContent="Notification deleted";
    if(!N.length){ render(); panel.focus(); } else (nxt?.querySelector(".nmain[data-go]")||nxt?.querySelector(".ndel"))?.focus(); return; }
  const m=ev.target.closest(".nmain[data-go]"); if(!m) return; const x=N.find(y=>y.id===+m.closest(".nrow").dataset.n);
  if(m.dataset.go==="import"){ closeP(); showToast("Import tools isn't built in the prototype."); return; }
  if(m.dataset.go==="freightfail"){ freightDlg(x); return; }
  closeP();
  if(x.q!==BUILT){ showToast(`Only quote ${BUILT} is built in the prototype.`); return; }
  if(!["page-quotes","page-home","page-create"].some(c=>document.body.classList.contains(c))){ showToast(`You're on quote ${BUILT}.`); return; }
  document.body.classList.remove("page-create"); setPage("quote"); });
/* production: "Get Freight Failed" (GeneralConfirmationComponent) with the message, M3's first error cause and OK */
function freightDlg(x){ closeP(); let w=q("#tnFfDlg"); if(!w){ w=document.createElement("div"); w.className="dlgwrap"; w.id="tnFfDlg"; document.body.append(w); }
  w.innerHTML=`<div class="dlg tnffdlg" role="alertdialog" aria-modal="true" aria-labelledby="ffT" aria-describedby="ffD"><h2 id="ffT">Freight wasn't calculated</h2>
    <p class="dlgtx" id="ffD">M3 couldn't calculate freight for quote ${x.q}.<span class="ffwhy"><b>Reason from M3</b>${esc(x.why||"No reason given.")}</span></p>
    <div class="dlgbtns"><button type="button" class="dbtn yes" id="ffOk">OK</button></div></div>`;
  w.hidden=false; const done=()=>{ w.hidden=true; bell.focus(); };
  q("#ffOk").onclick=done; q("#ffOk").focus();
  w.onkeydown=e=>{ if(e.key==="Escape"||e.key==="Tab"){ e.preventDefault(); if(e.key==="Escape") done(); } };
  w.onclick=e=>{ if(e.target===w) done(); }; }
/* a new one arrives over the WebSocket: it goes on top (the list keeps 12), the count goes up and the bell shakes */
const PUSH=[["quote_updated",BUILT],["freight_ok",BUILT],["quote_created",BUILT],["docs_ok",BUILT]]; let pi=0;
function push(){ const [t,qn]=PUSH[pi++%PUSH.length]; N.unshift({id:nextId++,t,q:qn,at:new Date(),read:false}); N=N.slice(0,12); setBadge();
  if(open){ N[0].fresh=true; N[0].read=true; setBadge(); render(); }
  bell.classList.remove("shake"); void bell.offsetWidth; bell.classList.add("shake"); live.textContent=`New notification: ${msgOf(N[0])}`; }
/* ---- demo bar: after "Top navigation bar" ---- */
const tl=q("#tnOn")?.closest("label");
if(tl){ const s=document.createElement("span"); s.className="ntdemo";
  s.innerHTML=`<label title="v5 only, with the top navigation bar: the mock notifications. Production has no empty state; here the bell still opens.">Notifications
    <select id="tnNSet" autocomplete="off"><option value="some">${N.length} (${N.filter(x=>!x.read).length} unread)</option><option value="none">None</option></select></label>
    <button type="button" class="pbtn" id="tnNPush" title="v5 only: a new notification arrives, as over production's WebSocket. Turn on the top navigation bar to see it.">New notification</button>`;
  tl.after(s);
  q("#tnNSet").addEventListener("change",e=>{ N=e.target.value==="none"?[]:ALLSEED(); closeP(); setBadge(); });
  q("#tnNPush").addEventListener("click",push); }
setBadge();
/* the list's flags weren't ready when this ran: read them again once the page has loaded, before anyone opens the bell */
if(!window.qomAttention) addEventListener("load",()=>{ if(!window.qomAttention||open||N.some(x=>x.fresh)) return; ATT=attnSeed();
  const sel=q("#tnNSet"); if(sel&&sel.value==="none") return; N=ALLSEED(); setBadge();
  if(sel) sel.options[0].textContent=`${N.length} (${N.filter(x=>!x.read).length} unread)`; });
})();
</script>
