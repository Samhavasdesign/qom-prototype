<script>
/* ==== v5 (Nov 25): top navigation bar, a trial (see topnav.css). The demo bar's "Top navigation bar" switch turns it on;
   off by default, remembered in the browser. It reuses the side nav's own icons and actions: Quotes opens the Quotes list,
   Search opens global search (the side nav's Search button), New quote opens the one-step New quote form, Log out opens the same
   sign-out dialog. Search and New quote sit in the right-hand group (Sam, Nov 25), so the links have room. */
(function(){
const q=s=>document.querySelector(s);
let on=true; try{ on=localStorage.getItem("qom-v5-topnav")!=="off"; }catch(e){}
const rail=q(".rail"); if(!rail) return;
/* Quotes is found by data-nav: the Quotes list layer may already have renamed it "Quotes & orders" */
const icon=name=>{ const a=(name==="Quotes"&&rail.querySelector('a.rlink[data-nav="quotes"]'))||[...rail.querySelectorAll("a.rlink")].find(x=>x.textContent.trim()===name); const s=a&&a.querySelector("svg"); return s?s.outerHTML.replace(/width="22" height="22"/,'width="16" height="16"'):""; };
const LINKS=["Home","Clients","Projects","Quotes","Orders"]; /* Home was Welcome (Nov 25); home.js opens it */
const bar=document.createElement("nav"); bar.className="tnbar"; bar.id="tnBar"; bar.setAttribute("aria-label","QOM navigation");
bar.innerHTML=`<a href="#" class="tnmark" data-nav="home" aria-label="Waterworks QOM, Home">WATERWORKS</a>
  <div class="tnlinks">${LINKS.map(n=>{ const a=`<a href="#"${n==="Quotes"?' data-nav="quotes" aria-current="page"':n==="Home"?' data-nav="home"':` data-tn="${n}"`}>${n}</a>`; /* no icons on the links (Sam, Nov 25): type-led, as the brand; the chevron and the right-hand controls keep theirs */
    /* Recent, back (Sam, Dec 4): removed earlier the same day as a duplicate of Home and ⌘K, but it was the only way back to the quote
       you were editing that's on screen everywhere. The label opens the list, the chevron opens what you opened last */
    return n!=="Quotes"?a:`<span class="tnsplit">${a}<button type="button" class="tnchev" id="tnRecentB" aria-haspopup="menu" aria-expanded="false" aria-controls="tnRecent" aria-label="Recently opened" title="Recently opened"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>
      <div class="tnmenu tnrecent" id="tnRecent" role="menu" aria-label="Recently opened" hidden></div></span>`; }).join("")}</div>
  <div class="tnright">
    <button type="button" class="tnsearch" data-tn="search" aria-label="Search clients, projects, quotes and orders"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>Search</span><kbd>${/Mac|iPhone|iPad/.test(navigator.platform)?"⌘":"Ctrl "}K</kbd></button>
    <button type="button" class="tncta" data-tn="new" title="Start a new quote"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>New quote</span></button>
    <span class="tndiv" aria-hidden="true"></span>
    <span class="tnenv" title="You're on the staging environment">STAGING</span>
    <div class="tnav-bell"><button type="button" class="tnicon" id="tnBell" aria-haspopup="dialog" aria-expanded="false" aria-controls="tnNotif" aria-label="Notifications" title="Notifications"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 1.5h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/></svg></button><span class="tnbadge" id="tnBadge" hidden></span></div>
    <div class="tnav-acct"><button type="button" class="tnicon" data-tn="acct" aria-haspopup="menu" aria-expanded="false" aria-controls="tnMenu" aria-label="Account: Samantha Havas" title="Samantha Havas"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="9" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6z"/></svg></button>
      <div class="tnmenu" id="tnMenu" role="menu" aria-label="Account" hidden>
        <div class="who"><b>Samantha Havas</b>Sales consultant · USC</div>
        <button type="button" role="menuitem" data-tn="import">${icon("Import Tools")}Import tools</button>
        <button type="button" role="menuitem" data-tn="prod">Go to production</button>
        <div class="sep" role="separator"></div>
        <button type="button" role="menuitem" data-tn="logout"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/></svg>Log out</button>
      </div></div>
  </div>`;
q(".app").before(bar);
/* New quote beside the list links, and no search field in the bar (Sam, Dec 4): New quote follows Quotes & orders (or Orders with
   separate pages), the place it belongs to, rather than sitting with the utilities on the right. Global search stays on ⌘K / Ctrl+K */
{ const cta=bar.querySelector(".tncta"), sr=bar.querySelector(".tnsearch"); if(cta) bar.querySelector(".tnlinks").append(cta); if(sr) sr.hidden=true; }
const menu=q("#tnMenu"), acct=bar.querySelector('[data-tn="acct"]');
function closeMenu(focus){ if(menu.hidden) return; menu.hidden=true; acct.setAttribute("aria-expanded","false"); if(focus) acct.focus(); }
bar.addEventListener("click",ev=>{ const b=ev.target.closest("[data-tn]"); if(!b) return; ev.preventDefault(); const k=b.dataset.tn;
  if(k==="search"){ q("#gsBtn")?.click(); return; }
  if(k==="new"){ q("#propNew")?.click(); return; } /* the one-step New quote form (proposal.js), as Quotes list → Create new */
  if(k==="acct"){ const open=menu.hidden; menu.hidden=!open; acct.setAttribute("aria-expanded",String(open)); if(open) menu.querySelector("button")?.focus(); return; }
  closeMenu();
  if(k==="logout"){ q("#logoutBtn")?.click(); return; }
  const what={import:"Import tools",prod:"Production"}[k]||k;
  showToast(`${what} isn't built in the prototype.`); });
document.addEventListener("click",ev=>{ if(!ev.target.closest(".tnav-acct")) closeMenu(); });
menu.addEventListener("keydown",ev=>{ const items=[...menu.querySelectorAll("button")], i=items.indexOf(document.activeElement);
  if(ev.key==="Escape"){ ev.preventDefault(); closeMenu(true); }
  else if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); items[(i+(ev.key==="ArrowDown"?1:-1)+items.length)%items.length].focus(); } });
/* back to the list from a quote: the top bar removes the breadcrumb row, so the quote page says where it sits (Sam, Nov 25).
   data-nav="quotes" opens the list as the user left it (v2's own handler) */
const back=document.createElement("a"); back.href="#"; back.className="qback"; back.dataset.nav="quotes";
back.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>Quotes &amp; orders`;
(q(".ptitle")||q("#quoteTitle"))?.before(back);
/* ---- Recently opened: quotes and orders, what you opened in this visit first, then Home's "Pick up where you left off" ---- */
const rec=q("#tnRecent"), recB=q("#tnRecentB"), BC=document.body.classList, opened=[];
const onQuotePage=()=>!["page-quotes","page-home","page-create"].some(c=>BC.contains(c));
const curOrder=()=>BC.contains("page-order")?(document.title.match(/Order (\d+)/)||[])[1]||"":"";
new MutationObserver(()=>{ const k=onQuotePage()?"q6000024967":curOrder()?"o"+curOrder():""; if(!k||opened[0]===k) return;
  const i=opened.indexOf(k); if(i>=0) opened.splice(i,1); opened.unshift(k); }).observe(document.body,{attributes:true,attributeFilter:["class"]});
function recList(){ const home=window.qomRecent?.()||[], ords=window.qlxOrders?.()||[], out=[], seen=new Set();
  opened.forEach(k=>{ if(k[0]==="q"){ const r=home.find(x=>x.id===k.slice(1)); if(r) out.push({...r,kind:"quote",when:"Today"}); }
    else { const o=ords.find(x=>x.ord===k.slice(1)); if(o) out.push({kind:"order",id:o.ord,proj:o.proj,cust:o.cust,when:"Today"}); } });
  out.forEach(r=>seen.add(r.kind+r.id)); home.forEach(r=>{ if(!seen.has("quote"+r.id)) out.push({...r,kind:"quote"}); });
  return out.slice(0,5); }
function closeRecent(focus){ if(rec.hidden) return; rec.hidden=true; recB.setAttribute("aria-expanded","false"); if(focus) recB.focus(); }
function openRecent(){ const here=onQuotePage(), ord=curOrder(), dirty=typeof S!=="undefined"&&S.dirty;
  rec.innerHTML=`<div class="rh" aria-hidden="true">Recently opened</div>`+recList().map(r=>{ const cur=r.kind==="order"?r.id===ord:r.built&&here&&!ord, uns=r.built&&dirty;
    return `<button type="button" role="menuitem" data-rq="${r.kind[0]}${r.id}"${r.kind==="quote"?` data-hmq="${r.id}"`:""}${cur?' aria-current="page"':""}><span class="rq">${r.kind==="order"?"Order ":""}${r.id}</span><span class="rp">${esc(r.proj||"—")}<small>${esc(r.cust)}</small></span><span class="rw">${uns?`<i class="udot" aria-hidden="true"></i><span class="sr">Unsaved changes, </span>`:""}${cur?"Open now":r.when}</span></button>`; }).join("")
    +`<div class="sep" role="separator"></div><button type="button" role="menuitem" data-rq="all">All ${(window.qlxNavName?.("quotes")||"quotes & orders").toLowerCase().replace("&","&amp;")}</button>`;
  closeMenu(); rec.hidden=false; recB.setAttribute("aria-expanded","true"); rec.querySelector("button")?.focus(); }
recB.addEventListener("click",ev=>{ ev.preventDefault(); ev.stopPropagation(); rec.hidden?openRecent():closeRecent(); });
rec.addEventListener("click",ev=>{ const b=ev.target.closest("[data-rq]"); if(!b) return; ev.preventDefault(); ev.stopPropagation(); const k=b.dataset.rq; closeRecent();
  if(k==="all"){ BC.remove("page-create"); q('#tnBar .tnlinks a[data-nav="quotes"]').click(); return; }
  if(k[0]==="o"){ if(curOrder()===k.slice(1)){ showToast(`You're on order ${k.slice(1)}.`); return; } BC.remove("page-create"); setPage("quotes"); window.qomOpenOrder?.(k.slice(1)); return; }
  const id=k.slice(1); if(id!=="6000024967"){ showToast("Only quote 6000024967 is built in the prototype."); return; }
  if(onQuotePage()&&!curOrder()){ showToast("You're on quote 6000024967."); return; }
  BC.remove("page-create"); setPage("quote"); });
rec.addEventListener("keydown",ev=>{ const items=[...rec.querySelectorAll("button")], i=items.indexOf(document.activeElement);
  if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); closeRecent(true); }
  else if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); items[(i+(ev.key==="ArrowDown"?1:-1)+items.length)%items.length].focus(); }
  else if(ev.key==="Home"||ev.key==="End"){ ev.preventDefault(); items[ev.key==="Home"?0:items.length-1].focus(); }
  else if(ev.key==="Tab") closeRecent(); });
document.addEventListener("click",ev=>{ if(!ev.target.closest(".tnsplit")) closeRecent(); });
function apply(){ document.documentElement.classList.toggle("tnav",on); closeMenu(); closeRecent(); dispatchEvent(new Event("resize")); if(typeof fitPanes==="function") fitPanes(); if(typeof placeBar==="function") placeBar(); }
const sw=q("#tnOn"); if(sw){ sw.checked=on; sw.addEventListener("change",()=>{ on=sw.checked; try{ localStorage.setItem("qom-v5-topnav",on?"on":"off"); }catch(e){} apply(); }); }
apply();
})();
</script>
