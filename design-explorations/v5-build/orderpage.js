<script>
/* ==== v5 (Dec 3): the order page. An order number in Quotes & orders (the Order column, Quick view's Open order) opens it.
   Production's order page is five tabs of read-only fields (Essential Order Info, Header Information, Shipping Information,
   Associations, Deliveries) and a side panel (PDF Preview, Order Information, Selected Products; Sam's screenshots). SCs use it to
   check what shipped and what's owed: Annie looks at shipped, picklist printed, backordered and FedEx tracking, and can't change
   anything; Kelli: the most common question is why a client was charged a balance. So one read-only page, no tabs: the money at
   the top, the lines with their status, deliveries with tracking beside them, and the fields from the five tabs as Details.
   Data from the list (window.qlxOrderData in quotes-list.js); deliveries, dates, contacts and terms are mock, made from the order
   number. Not built: the order PDF. While body has .page-order the list stays where it was underneath, so Back returns to it. */
(function(){
const q=s=>document.querySelector(s), B=document.body;
const svg=(d,w=16)=>`<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={left:svg('<path d="m15 18-6-6 6-6"/>'),copy:svg('<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',14),
  check:svg('<path d="M20 6 9 17l-5-5"/>',13),truck:svg('<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',18),
  clock:svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',13),file:svg('<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>'),
  lock:svg('<rect width="18" height="11" x="3" y="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',14),alert:svg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',15)};
const e=s=>String(s??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const usd=n=>(n<0?"-":"")+"$"+Math.abs(n).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2});
const pd=s=>new Date(+s.slice(6),+s.slice(0,2)-1,+s.slice(3,5));
const fmt=d=>d.toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
const add=(d,n)=>{ const x=new Date(d); x.setDate(x.getDate()+n); return x; };
const NAMES=["Rae Kim","Theo Banks","Ivy Chen","Marcus Hale","Nina Ortiz","Sam Reyes"];

const page=document.createElement("section"); page.id="orderPage"; page.setAttribute("aria-labelledby","opTitle"); q(".main").append(page);
let prevTitle="", D=null;

function mock(d){ /* the order page's own made-up fields, steady for each order number */
  const h=+String(d.ord).slice(-4), od=pd(d.odate), lines=d.rooms.flatMap(r=>r.lines), shipped=lines.filter(l=>l.status==="Shipped");
  const big=lines.length>4, carrier=big?"Freight (LTL)":"FedEx Parcel", method=big?"LTL":"Parcel";
  const dels=[]; if(shipped.length){ const cut=Math.ceil(shipped.length/2), parts=shipped.length>2?[shipped.slice(0,cut),shipped.slice(cut)]:[shipped];
    parts.forEach((ls,i)=>dels.push({id:5500+(h%400)+i,carrier,method,track:String(381478000000+h*37+i*911).slice(0,12),date:add(od,9+i*6),lines:ls})); }
  const cdd=l=>l.status==="Backordered"?add(od,70+(h%20)):l.status==="Picklist printed"?add(od,24):add(od,8+(h%6));
  return {rdd:add(od,35+(h%25)),cdd,dels,po:h%3?"PO-"+(4100+h%900):"",terms:d.nc?"No charge":h%2?"Requested date, paid in full":"50% deposit, balance before shipping",
    service:big?"White glove delivery (W02)":"Standard Shipping (S01)",cost:d.type==="Commercial"?"Commercial":"Chicago showroom",resp:NAMES[h%6],
    delC:NAMES[(h+2)%6],payC:NAMES[(h+4)%6],acct:String(33700000+h*7)}; }

function render(){ const d=D, m=mock(d), lines=d.rooms.flatMap(r=>r.lines), bo=lines.filter(l=>l.status==="Backordered").length, pk=lines.filter(l=>l.status==="Picklist printed").length;
  /* a no-charge order (samples, warranty) is $0 throughout, as production shows it; its lines still ship */
  const total=d.nc?0:d.total, unVal=d.nc?0:d.unshipped, shippedVal=Math.max(0,total-unVal), bal=total-d.paid, unN=bo+pk;
  const stat=(l,v,sub,cls="")=>`<div class="op-stat ${cls}"><dt>${l}</dt><dd>${v}${sub?`<small>${sub}</small>`:""}</dd></div>`;
  const fld=(l,v)=>`<div><dt>${l}</dt><dd>${v||'<span class="op-none">—</span>'}</dd></div>`;
  const pill=s=>`<span class="op-st ${s==="Shipped"?"ok":s==="Backordered"?"bo":"pk"}">${s==="Shipped"?IC.check:s==="Backordered"?IC.alert:IC.clock}${s}</span>`;
  page.innerHTML=`
  <nav class="qcrumbs" aria-label="Breadcrumb"><ol><li><a href="#" data-op="back">${(window.qlxNavName?.()||"Quotes & orders").replace("&","&amp;")}</a></li><li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg><span aria-current="page">Order ${e(d.ord)}</span></li></ol></nav>
  <div class="op-head">
    <div><h1 id="opTitle" tabindex="-1">Order ${e(d.ord)}</h1>
      <p class="op-facts"><b>${e(d.cust)}</b>${d.proj?` · ${e(d.proj)}`:""}${d.spec.firm?` · Specifier ${e(d.spec.firm)}`:""} · ${e(d.type)} · ${e(d.sub)}${d.otype!=="Sales order"?` · <b>${e(d.otype)}</b>`:""}${d.elem?` · <b>${e(d.elem)}</b>`:""} · Ordered ${fmt(pd(d.odate))} · ${lines.length} ${lines.length===1?"line":"lines"}${d.rooms.length>1?` in ${d.rooms.length} rooms`:""} · ${d.quote?`From quote <a href="#" data-op="quote">${e(d.quote.id)}</a>`:`${e(d.qtext||"No QOM quote")}`}</p></div>
    <div class="op-acts"><button type="button" class="btn ghost" data-op="pdf">${IC.file}Preview PDF</button>${d.quote&&!document.documentElement.classList.contains("v1")?`<button type="button" class="btn ghost" data-op="dup">Duplicate as a quote</button>`:""}</div>
  </div>
  <p class="op-ro">${IC.lock}Orders are managed by your CSS in M3. You can check them here, not change them.</p>
  ${bo?`<p class="op-alert">${IC.alert}<span><b>${bo} ${bo===1?"line is":"lines are"} backordered.</b> The dates below are M3's latest; ask your CSS if the client needs them sooner.</span></p>`:""}
  <dl class="op-money">
    ${d.tot?stat("Total",usd(total),d.nc?"No charge":""):""}
    ${stat("Paid",d.nc?"$0.00":usd(d.paid),d.nc?"No charge":m.terms)}
    ${d.tot?stat("Balance due",d.nc||bal<=0?"$0.00":usd(bal),d.nc?"No charge":bal<=0?`${IC.check}Paid in full`:"",bal>0&&!d.nc?"due":bal<=0||d.nc?"done":""):""}
    ${stat("Shipped",usd(shippedVal),`${lines.length-bo-pk} of ${lines.length} lines`)}
    ${stat("Unshipped",usd(unVal),unN?[bo?`${bo} backordered`:"",pk?`${pk} picklist printed`:""].filter(Boolean).join(", "):`${IC.check}Everything shipped`,unN?"":"done")}
  </dl>
  <div class="op-body">
    <section class="op-lines" aria-label="Lines">
      ${d.rooms.map(r=>`<div class="op-room"><div class="op-rn">${e(r.name)}<span>${r.lines.length} ${r.lines.length===1?"line":"lines"}</span></div>
        ${r.lines.map(l=>`<div class="op-line"><span class="op-q">${l.qty}</span><span class="op-n"><b>${e(l.name)}</b><small>${e(l.sku)} · ${l.status==="Shipped"?"Delivered":"Confirmed delivery"} ${fmt(m.cdd(l))}</small></span>${pill(l.status)}<span class="op-p">${usd(l.qty*l.unit)}</span></div>`).join("")}</div>`).join("")}
    </section>
    <aside class="op-side">
      <section class="op-card" aria-labelledby="opDelT"><h2 id="opDelT">Deliveries</h2>
        ${m.dels.length?m.dels.map(v=>`<div class="op-del"><div class="op-dh">${IC.truck}<b>Delivery ${v.id}</b><span>Shipped ${fmt(v.date)}</span></div>
          <dl class="op-kv">${fld("Carrier",`${e(v.carrier)} · ${e(v.method)}`)}${fld("Tracking #",`<span class="op-track">${v.track}<button type="button" class="op-cp" data-op="copy" data-v="${v.track}" aria-label="Copy tracking number ${v.track}" title="Copy">${IC.copy}</button></span>`)}</dl>
          <p class="op-dl">${v.lines.map(l=>`${l.qty} × ${e(l.sku)}`).join(", ")}</p></div>`).join(""):`<p class="op-empty">Nothing has shipped yet.</p>`}
      </section>
      <section class="op-card" aria-labelledby="opDetT"><h2 id="opDetT">Details</h2>
        <h3>Order</h3><dl class="op-kv">${fld("Customer",`${m.acct} · ${e(d.cust)}`)}${fld("Order type",`${e(d.type)} · ${e(d.sub)} · ${e(d.otype)}`)}${d.elem?fld("Project element",e(d.elem)):""}${fld("Requested delivery",fmt(m.rdd))}${fld("Payment terms",e(m.terms))}</dl>
        <h3>Header</h3><dl class="op-kv">${fld("Sales consultant",e(d.sc))}${fld("Responsible",e(m.resp))}${fld("Payer (bill to)",e(d.payer))}${fld("Description",e(d.desc))}</dl>
        <h3>Shipping</h3><dl class="op-kv">${fld("Delivery address",e(d.addr))}${fld("Service level",e(m.service))}${fld("Customer PO",e(m.po))}${fld("Cost center",e(m.cost))}</dl>
        <h3>Contacts</h3><dl class="op-kv">${fld("Delivery contact",`${e(m.delC)}<small>${e(m.delC.toLowerCase().replace(" ","."))}@example.com</small>`)}${fld("Payer contact",`${e(m.payC)}<small>${e(m.payC.toLowerCase().replace(" ","."))}@example.com</small>`)}${fld("Specifier",d.spec.firm?`${e(d.spec.name||d.spec.firm)}<small>${e(d.spec.firm)}</small>`:"")}</dl>
      </section>
    </aside>
  </div>`; }

function open(ord){ const d=window.qlxOrderData?.(ord); if(!d){ showToast(`Order ${ord} isn't in the prototype's mock data.`); return; }
  D=d; if(!B.classList.contains("page-order")) prevTitle=document.title; render(); B.classList.add("page-order"); document.title=`Order ${ord} · QOM`;
  scrollTo(0,0); q("#opTitle").focus({preventScroll:true}); }
function leave(){ if(!B.classList.contains("page-order")) return; B.classList.remove("page-order"); document.title=prevTitle||document.title; dispatchEvent(new Event("resize")); }
window.qomOpenOrder=open;

page.addEventListener("click",ev=>{ const b=ev.target.closest("[data-op]"); if(!b) return; ev.preventDefault(); const k=b.dataset.op;
  if(k==="back"){ leave(); scrollTo(0,0); q("#qlxQ")?.focus({preventScroll:true}); return; }
  if(k==="quote"){ leave(); window.qlxOpenQuote?window.qlxOpenQuote(D.quote.id):showToast("Only quote 6000024967 is built in the prototype."); return; }
  if(k==="copy"){ navigator.clipboard?.writeText(b.dataset.v).catch(()=>{}); showToast("Copied "+b.dataset.v); return; }
  if(k==="pdf"){ showToast("The order PDF isn't built in the prototype."); return; }
  if(k==="dup"){ showToast(`Duplicate quote ${D.quote.id} from its Quick view on Quotes & orders.`); } });
/* any page change leaves the order page first (the top bar, Home, a quote, New quote) */
const oSet=setPage; setPage=function(){ leave(); return oSet.apply(this,arguments); };
new MutationObserver(()=>{ if(B.classList.contains("page-order")&&(B.classList.contains("page-home")||B.classList.contains("page-create")||!B.classList.contains("page-quotes"))) leave(); }).observe(B,{attributes:true,attributeFilter:["class"]});
})();
</script>
