<script>
/* ==== v5 (Nov 24): Quotes list redesign, first pass (QOM-3332; brief "Improved Quote Search") ====
   A layer over v2's Quotes list (QL, renderQL, setPage). The demo bar's "Quotes list redesign" switch turns it on (default) or off (today's list).
   From the brief's requirements: a Pipeline status column you can sort and filter; no Actions column; the whole row opens its Quick view (the quote until Nov 25, and again Dec 1 to 3);
   a Project column for every quote; no Converted / Not yet converted Status column. Quotes and orders share one list here
   (open decision 1, pending Max): a converted quote shows its order number in Order, and the Converted filter narrows it.
   From the Sales Portal demo (Jen, Nov 24): a Total column with a value filter, a flag when the estimated conversion date has passed
   (stale pipelines skew the forecast), a Quick view of what's on a quote without opening it, and the delivery address in search.
   Mock data only: pipeline status, project, address, conversion date, order number and lines are added to QL's made-up rows.
   Quote 6000024967 reads the open quote itself (its rooms, lines, address and Est. Conv. Date).
   Three kinds of row (codebase check, Nov 25): an open quote; a converted quote, one row with its order number (the quote and order
   link both ways); and an order with no QOM quote behind it (keyed in M3, or e-commerce), which needs its own row and opens the order. */
(function(){
const q=s=>document.querySelector(s);
const X={on:true,q:"",who:"me",type:"",pipes:new Set(),arch:false,archV:false,role:"resi",otypes:new Set(),expd:false,com:true,tot:true,lostX:new Set(),val:0,sort:"id",dir:-1,size:50,page:1,qv:null,
  tab:"quotes",sortBy:{quotes:["mine",-1],orders:["odate",-1],projects:["act",-1]},found:"",proj:"",specs:new Set(),specQ:"",dt:{f:"",from:"",to:"",pre:""}};
X.sort="mine"; /* your own last edit first (Sam, Dec 1; it was last edited by anyone first earlier the same day) */
/* dismissing Action items lasts until the page is reloaded (Sam, Dec 3; it was remembered in the browser), or until something new
   needs attention; moving between pages in the app keeps it dismissed */
let attnX=new Set(); try{ localStorage.removeItem("qom-v5-attnx"); }catch(e){}
const saveAttnX=()=>{};
/* Needs attention as triage (Sam, Dec 4): demo-bar switch, on by default, remembered in the browser. On, the right-hand box goes and a
   button in the title row opens Quick view on the most urgent of three trimmed reasons (attnTri); off shows the box as it was */
/* where Needs your attention goes (Sam, Dec 4): "top", a group at the top of the table; "button", the title row's button that opens
   Quick view's triage; "box", the right-hand box. top and button use the three triage reasons */
let MODE="top"; try{ MODE=localStorage.getItem("qom-v5-attnmode")||(localStorage.getItem("qom-v5-attntri")==="off"?"box":"top"); }catch(e){}
if(!["top","button","box"].includes(MODE)) MODE="top";
let TRI=MODE!=="box";
let attFold=null; try{ attFold=JSON.parse(localStorage.getItem("qom-v5-attnfold")||"null"); }catch(e){}
let attMore=false;
const T={on:false,idx:0,done:false,empty:false,timer:null}; /* Quick view's triage mode */
/* ?v1 (Sam, Dec 6): the QOM-3336 handoff link shows only what v1 builds. Everything in the prototype is v1 except Projects and
   duplicating quotes, so ?v1 hides the Projects nav item, page and tab, project-name links (plain text instead), Quick view's project
   line, the "Open project" search strip and Duplicate. Link-only, not remembered; without it the prototype is unchanged */
const V1=(()=>{ try{ return new URLSearchParams(location.search).has("v1"); }catch(e){ return false; } })();
document.documentElement.classList.toggle("v1",V1);
try{ X.on=localStorage.getItem("qom-v5-qlx")!=="off"; const st_=localStorage.getItem("qom-v5-qlxtab"); if(st_==="orders"||(st_==="projects"&&!V1)){ X.tab=st_; [X.sort,X.dir]=X.sortBy[st_]; } }catch(e){}

/* pipeline status: sp-fe's PROJECT_STATUS (quote-constants.ts) plus Lost; rank sets the sort order */
const PIPE=[["Predictable",">95%","pr"],["Feasible","75–95%","fe"],["Possible","<75%","po"],["Lead","","le"],["On Hold","","oh"],["Duplicate","","du"],["Lost","","lo"],["Crossover Order","","xo"]]; /* colours: the Sales Portal's, see quotes-list.css */
const RANK=Object.fromEntries(PIPE.map((p,i)=>[p[0],i]));
const PROJ=["Henry bar and club house","Hudson Street residence","Ocean View 127","Maple Row townhouse","Lakeside spa","Park Avenue penthouse","Hotel Linden","Bayside model units","Cedar Point lodge","Greenwich renovation","Tribeca loft","Harbor house","Chelsea office","Orchard Lane phase 2","Stonegate kitchen","Willow Brook cottage","Fenwick hotel lobby","Grey Owl duplex","Ashford residence","Linden Street brownstone"];
const STREETS=["Ocean View Road","Harbor Lane","Main Street","Elm Avenue","Shore Drive","Hill Road","Park Place","Mill Street","Bay Road","Orchard Way"];
const TOWNS=["Anytown NY 01001","Sampleville CT 06001","Exampleton NJ 07001","Mocksburg MA 01003"];
const ROOMS=["Primary Bath","Guest Bath","Powder Room","Kitchen","Bar","Laundry","Lobby Restroom","Spa"];
const POOL=CAT.filter(p=>p.price>0&&p.st===20&&!p.part);
const pname=p=>p.name+(p.fin?" in "+p.fin:"");
const STALE_OK=p=>!["Lost","Duplicate","Crossover Order"].includes(p); /* a passed date on a lost or duplicate quote doesn't matter */
(function seedRows(){ let seed=31; const rnd=n=>{ seed=(seed*9301+49297)%233280; return Math.floor(seed/233280*n); };
  const W=[[0,14],[1,20],[2,24],[3,16],[4,8],[5,7],[6,11]], tot=W.reduce((a,b)=>a+b[1],0);
  const pick=()=>{ let r=rnd(tot); for(const [i,w] of W){ if(r<w) return PIPE[i][0]; r-=w; } return "Possible"; };
  const md=(y,m,d)=>String(m).padStart(2,"0")+"/"+String(d).padStart(2,"0")+"/"+y;
  QL.rows.forEach(r=>{ const conv=r.status==="Converted";
    r.pipe=r.built?"Predictable":conv?(rnd(5)?"Predictable":"Feasible"):pick();
    r.proj=r.built?r.project:PROJ[1+rnd(PROJ.length-1)];
    r.ord=conv?String(1000400000+rnd(99999)):"";
    const qd=new Date(2026,9,30-Math.round((6000024967-+r.id)/3*2.2)); r.date=md(qd.getFullYear(),qd.getMonth()+1,qd.getDate());
    if(r.built) return; /* the open quote's own data is read live, below */
    /* expiry follows QOM's rule (Header Information): 30 days after entry for Residential, 18 months for Commercial (Nov 25 audit:
       random dates had Resi quotes expiring in 2028). Older open Resi quotes are expired, so they're hidden behind "Show n expired" */
    const xd=new Date(qd); if(r.type==="Commercial") xd.setMonth(xd.getMonth()+18); else xd.setDate(xd.getDate()+30); r.exp=md(xd.getFullYear(),xd.getMonth()+1,xd.getDate());
    r.addr=r.proj==="Ocean View 127"?"127 Ocean View Road, "+TOWNS[rnd(TOWNS.length)]:(10+rnd(480))+" "+STREETS[rnd(STREETS.length)]+", "+TOWNS[rnd(TOWNS.length)];
    /* estimated conversion: Jul 2026 to Jun 2027, so about a third of open quotes have a date that's passed */
    const m=7+rnd(12); r.conv=md(m>12?2027:2026,m>12?m-12:m,1+rnd(28));
    if(!rnd(7)){ const cd=new Date(2026,10,25+rnd(14)); r.conv=md(cd.getFullYear(),cd.getMonth()+1,cd.getDate()); } /* a few close in the next two weeks */
    const nr=1+rnd(3), names=[...ROOMS].sort(()=>rnd(3)-1).slice(0,nr), big=r.type==="Commercial"?4:1;
    r.rooms=names.map(n=>({name:n,lines:Array.from({length:1+rnd(4)},()=>{ const p=POOL[rnd(POOL.length)]; return {sku:p.sku,name:pname(p),qty:(1+rnd(3))*big,unit:p.price}; })})); }); })();

/* specifier and last edited (SC feedback, Dec 1: Leslie and Annie). The specifier (the designer or architect who brought the
   project) is who SCs search and sort by; the sold-to customer is secondary and is usually the payer too. A project keeps one
   specifier across quotes, whoever is bidding, so the mock ties the specifier to the project. Last edited: SCs want what they
   touched last on top, as Q2O did. QOM can't read when a quote was last saved yet (QOM-3571), so this needs that first. Mock only */
const SPECS=[["Whitfield Design Studio","Dana Whitfield"],["Larkspur Interiors","Ana Lark"],["Hollis & Vane Architects","Marcus Hollis"],["Juniper House Design","Priya Raman"],
  ["North Fork Interiors","Elena Brandt"],["Studio Calder","Jonah Calder"],["Ashby Lane Design","Ruth Ashby"],["Meridian Architecture","Theo Mendes"],["Bellwood Interiors","Claire Bellwood"],
  ["Okafor Mills Studio","Ada Okafor"],["Greystone Design Group","Victor Hale"],["Linden & Rowe","Sasha Rowe"]];
(function seedSpec(){ let s=41; const rnd=n=>{ s=(s*9301+49297)%233280; return Math.floor(s/233280*n); };
  const byProj={}; QL.rows.forEach(r=>{ if(r.built) return; const p=r.proj||r.id; byProj[p]=byProj[p]||SPECS[rnd(SPECS.length)]; [r.specFirm,r.specName]=byProj[p]; });
  /* last edited: after the quote date, before today; Home's two other recent quotes are the latest after the open one */
  const ymd=d=>String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/"+d.getFullYear();
  const recent=QL.rows.filter(r=>!r.built&&r.sc===QL.ME&&!r.ord&&r.id).slice(0,2);
  QL.rows.forEach(r=>{ if(r.built){ r.edited="11/24/2026"; r.editedT="2:14 PM"; return; }
    const i=recent.indexOf(r); if(i===0){ r.edited="11/23/2026"; r.editedT="4:52 PM"; return; } if(i===1){ r.edited="11/21/2026"; r.editedT="10:08 AM"; return; }
    const q0=new Date(+r.date.slice(6),+r.date.slice(0,2)-1,+r.date.slice(3,5)), end=new Date(2026,10,20), span=Math.max(0,Math.round((end-q0)/864e5));
    const d=new Date(q0); d.setDate(d.getDate()+Math.min(span,rnd(span+1)*(rnd(3)?1:0)+rnd(4))); if(d>end) d.setTime(+end);
    r.edited=ymd(d); r.editedT=(1+rnd(11))+":"+String(rnd(60)).padStart(2,"0")+(rnd(2)?" AM":" PM"); }); })();
/* who edited (Sam, Dec 1): the list sorts by what you, the signed-in SC, edited last, as Q2O did ("what did I do last week?").
   So each quote knows who made its last edit (lastBy; a teammate, or a CSS) and when you last edited it (myEd), which can be before
   someone else's edit, or never. QOM stores neither today: it needs a last-saved time (QOM-3571) and who saved, per user. Mock:
   a quarter of your quotes were edited since by someone else; one in eight of other people's quotes were last edited by you, and a
   few by you earlier. Home's recent quotes and the open quote are yours, last. Quotes made in the prototype default to you */
(function seedEditors(){ let s3=57; const rnd=n=>{ s3=(s3*9301+49297)%233280; return Math.floor(s3/233280*n); };
  const ymd=d=>String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/"+d.getFullYear();
  const OTH=["Jordan Lee","Casey Morgan","Pat Kim (CSS)","Riley Chen"], keep=new Set(QL.rows.filter(r=>!r.built&&r.sc===QL.ME&&!r.ord&&r.id).slice(0,2));
  const before=(r,days)=>{ const q0=new Date(+r.date.slice(6),+r.date.slice(0,2)-1,+r.date.slice(3,5)), e=new Date(+r.edited.slice(6),+r.edited.slice(0,2)-1,+r.edited.slice(3,5));
    const d=new Date(e); d.setDate(d.getDate()-days); return d<q0?null:ymd(d); };
  QL.rows.forEach(r=>{ if(r.built||keep.has(r)||!r.edited) return;
    if(r.sc===QL.ME){ if(rnd(4)) return; const e=before(r,2+rnd(18)); r.lastBy=OTH[rnd(OTH.length)]; r.myEd=e; r.myEdT=e?(1+rnd(11))+":"+String(rnd(60)).padStart(2,"0")+(rnd(2)?" AM":" PM"):""; return; }
    const k=rnd(25); if(k<3){ r.lastBy=QL.ME; r.myEd=r.edited; r.myEdT=r.editedT; }
    else if(k<5){ const e=before(r,3+rnd(15)); r.myEd=e; r.myEdT=e?(1+rnd(11))+":00 AM":""; }
    else r.myEd=null; }); })();
/* projects (Leslie Petty, Dec 1): a project is the folder that holds every quote and order for a job, with several purchasers and
   one specifier. So the mock keeps one address per project, and gives the open quote's project (Henry bar and club house) an
   order and another open quote with other purchasers. Mock only */
(function seedProj(){ const b=QL.rows.find(r=>r.built); const addr={};
  QL.rows.forEach(r=>{ if(r.built) return; addr[r.proj]=addr[r.proj]||r.addr; r.addr=addr[r.proj]; });
  const mineOpen=QL.rows.filter(r=>!r.built&&r.sc===QL.ME&&!r.ord&&r.id), conv=QL.rows.filter(r=>!r.built&&r.ord);
  [mineOpen[2],conv[1],conv[4]].forEach(r=>{ if(!r||!b) return; r.proj=b.proj||b.project; r.specFirm="Whitfield Design Studio"; r.specName="Dana Whitfield"; r.addrLive=true; }); })();
/* paid, order pending (backend research, Nov 25): the customer pays the deposit on the checkout page, then QOM asks M3 to create the
   order. Until M3 answers, the quote has no order number. "pending": M3 hasn't answered yet (QOM retries every 5 minutes for up to 24
   hours); "held": M3 rejected it and the payment waits for someone to release it by hand.
   Since Dec 9 (Sam; two SCs read "paid" as "it's an order now", and one ranked paid-with-no-order as their most urgent item) a paid
   quote is an Orders row the moment it's paid: "Paid, creating the order" (blue) while M3 answers, "Paid, order not created" (red)
   once the payment is paused, with the amount paid and "waiting since" (QOM's prepayment timestamp means "in this state since";
   there's no paid-at column). When M3 answers, the row becomes the real order, same place, number filled in. The quote page is
   read-only from payment (production isn't: it keys read-only off the order number, and a paused batch is released against the quote
   as it is then, so an edit in that window silently changes the order). For Pauline: the list needs the prepayment status the
   retry job already queries (PAID or ORDER_CREATION_PAUSED with no tracking id), a small change; "held in M3" isn't always literal
   (a pause after the 24-hour window has nothing waiting in M3), so the row says "not created", and the batch status gives the reason.
   Mock: four open quotes (two of them Mine); the open quote 6000024967 reads the demo bar's Order state (orders.js, window.qomOrd) */
(function seedPaid(){ const open=QL.rows.filter(r=>!r.built&&!r.ord&&["Predictable","Feasible"].includes(r.pipe));
  const mine=open.filter(r=>r.sc===QL.ME), rest=open.filter(r=>r.sc!==QL.ME);
  [[mine[1],"pending","11/25/2026","9:42 AM"],[mine[3],"held","11/23/2026","4:18 PM"],[rest[2],"pending","11/25/2026","11:05 AM"],[rest[6],"pending","11/24/2026","6:51 PM"]]
    .forEach(([r,st,d,t])=>{ if(r) r.pay={st,date:d,time:t}; }); })();
/* archived quotes (Nov 25, from sp-fe): Archive Quote (the quote's ••• menu) takes a reason and "will remove it from your Pipeline and
   inactivate the quote so it cannot be converted"; its dialog says it can be unarchived "on the Quote Search page", which today's list
   doesn't offer. An archived quote opens read-only. Here: hidden by default, "Show n archived" brings them back, Quick view unarchives.
   Mock: most Lost and Duplicate quotes and a third of On Hold ones, with archive reasons from sp-fe's list */
/* M3's pipeline statuses (Nov 25, sp-fe quote-constants.ts PROJECT_STATUS, today's master): 15 in all. Lost is eight statuses, one per
   reason ("Lost due to Lead Time" and so on), and Crossover Order marks a quote from the migration. The list groups the eight under Lost
   (the filter can narrow to reasons) and the row keeps the reason: "Lost · Lead Time". Mock: a reason for every Lost quote, and three
   open quotes as Crossover Order.
   Sent, awaiting payment (Nov 25): a quote sent to the client with its payment link, deposit not paid. The row carries the deposit
   terms. Mock: about one in six open Predictable, Feasible or Possible quotes, deposit 50% of the subtotal */
const LOST=["Lost due to Lead Time","Lost due to Product Pricing","Lost due to Non-Responsive Client","Lost due to Freight Pricing","Lost due to Product Assortment","Lost due to Inventory Availability","Lost due to Specification","Lost for Other Reasons"];
const lostShort=l=>l==="Lost for Other Reasons"?"Other reasons":l.replace(/^Lost due to /,"");
(function seedStatus(){ let s=29; const rnd=n=>{ s=(s*9301+49297)%233280; return Math.floor(s/233280*n); }; let xo=0;
  QL.rows.forEach(r=>{ if(r.built||r.ord) return;
    if(r.pipe==="Lost") r.lost=LOST[rnd(LOST.length)];
    else if(!r.pay&&xo<3&&["Possible","Lead"].includes(r.pipe)&&!rnd(6)){ r.pipe="Crossover Order"; xo++; }
    else if(!r.pay&&["Predictable","Feasible","Possible"].includes(r.pipe)&&!rnd(5)){ const d=new Date(2026,10,24-2-rnd(20));
      r.sent={date:String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/"+d.getFullYear(),depR:.5}; } });
  /* expired: set by the rule in seedRows (30 days Resi, 18 months Com.), no longer seeded here */ })();
/* no quote starts archived (Sam, Dec 3: "we shouldn't auto archive anything"): a quote is archived only when an SC archives it from
   Quick view. Until Dec 3 the mock archived most Lost and Duplicate quotes and a third of On Hold ones (seedArch), which hid
   Duplicates that Leslie wants to see. Lost quotes are still hidden by default, a view setting, not archiving */
(function seedBlocks(){ const BLK=["2 lines are discontinued","1 line is short of stock at USC","Autospec isn't finished on 1 custom-priced line","The quote is open in M3"];
  const cand=QL.rows.filter(r=>!r.built&&!r.ord&&!r.pay&&!["Lost","Duplicate","Crossover Order"].includes(r.pipe));
  const mine=cand.filter(r=>r.sc===QL.ME); if(mine[1]) mine[1].blk=BLK[0]; if(mine[3]) mine[3].frFail="11/21/2026";
  cand.filter(r=>r.sc!==QL.ME).forEach((r,i)=>{ if(i%9===2) r.blk=BLK[(i/9|0)%BLK.length]; else if(i%11===5) r.frFail="11/2"+(i%4)+"/2026"; }); })();
const payOf=r=>{ if(!r.built) return r.pay||null; const o=window.qomOrd; return o&&!o.ord&&(o.pay==="pending"||o.pay==="held")?{st:o.pay,date:o.paidDate,time:o.paidTime}:null; };
/* why a held order stuck (Dec 4, from the repo check): M3 stores no reason text, but QOM keeps the stalled batch's status (EVSTAT)
   with the payment: 15 header error (an expired validity date stalls here too), 20 lines missing, 25 line error, 30 credit blocked.
   Mock: every held quote is a credit hold. Releasing it is manual work in M3 (OIS275), and it reads the quote as it is then, so
   edits made after payment go into the order. The client is told to contact their SC if no confirmation comes within 24 hours. */
const HELD_WHY="credit hold";
const HELD_DO="Don’t change this quote: saved changes go into the order. Ask your CSS to release it in M3.";
/* the open quote converts in the prototype (Convert to order, or M3 answering a paid quote): it moves to the Orders tab */
function syncBuilt(){ const b=QL.rows.find(r=>r.built), o=window.qomOrd; if(!b||!o) return; const was=b.ord;
  b.ord=o.ord||""; if(b.ord&&!was){ b.odate=o.ordDate||"11/25/2026"; b.nc=!!o.nc; b.paidR=o.nc?0:.5; b.shipR=1; } }
/* orders with no QOM quote: m3-services takes in every M3 sales order, whether or not a QOM quote exists. Mock only.
   Labelled by where the quote lives (Sam, Dec 4, after a code check across m3-services, sp-ux and sp-fe; Annie: every order is
   quoted first). M3 keeps the quote number on an order made from a quote (OOHEAD.OFNO), so most of these were quoted, just not in
   QOM: in JDE before QOM (crossover) or in M3. E-commerce orders are created in M3 with no quote, and anyone can key one into M3.
   So: "Quoted outside QOM" with its quote number (nothing to open), "Web order · no quote", "Keyed in M3 · no quote". The order type
   stays beside the date. How many of each exist today is Pauline's query (asked Dec 4) */
const OQ={out:{s:"Quoted outside QOM",tip:"Quoted before QOM or in M3, so there's no QOM quote to open"},web:{s:"Web order · no quote",tip:"A web order: it went straight into M3 without a quote"},m3:{s:"Keyed in M3 · no quote",tip:"Keyed straight into M3, with no quote"}};
const oqTxt=x=>x.qk==="out"?`Quoted outside QOM (quote ${x.oq})`:OQ[x.qk]?.s.replace(" · no quote",", no quote")||"No QOM quote";
const ORD_ONLY=(()=>{ let seed=77; const rnd=n=>{ seed=(seed*9301+49297)%233280; return Math.floor(seed/233280*n); };
  const md=(y,m,d)=>String(m).padStart(2,"0")+"/"+String(d).padStart(2,"0")+"/"+y, out=[];
  const custs=[...new Set(QL.rows.map(r=>r.cust))], scs=[QL.ME,"Jordan Lee","Riley Chen","Taylor Brooks","Sam Okafor"];
  for(let i=0;i<7;i++){ const web=i%3===2, qk=web?"web":[1,4,6].includes(i)?"out":"m3", dd=new Date(2026,9,28-i*9-rnd(5)), c=web?"WEB CUSTOMER "+(10400+rnd(500)):custs[rnd(custs.length)];
    out.push({oo:true,id:"",ord:String(1000500000+rnd(99999)),qk,oq:qk==="out"?String(2300000+rnd(99999)):"",src:OQ[qk].s,date:md(dd.getFullYear(),dd.getMonth()+1,dd.getDate()),
      type:web||rnd(4)?"Residential":"Commercial",cust:c,payer:c,proj:"",desc:web?"":["Showroom order","Replacement parts","Add-on to job"][rnd(3)],
      sc:web?"":scs[i===0?0:rnd(scs.length)],exp:"",pipe:"",m3:"",
      addr:(10+rnd(480))+" "+STREETS[rnd(STREETS.length)]+", "+TOWNS[rnd(TOWNS.length)],
      rooms:[{name:"Order lines",lines:Array.from({length:1+rnd(3)},()=>{ const p=POOL[rnd(POOL.length)]; return {sku:p.sku,name:pname(p),qty:1+rnd(2),unit:p.price}; })}]}); }
  return out; })();
const ALL=()=>QL.rows.concat(ORD_ONLY);
/* order type (Sam, Dec 3; Annie, Dec 1: she can't find the sample orders she placed, or who they were for): a sales order, or Samples,
   Warranty replacement (both at no charge) or Export. The row shows it only when it isn't a plain sales order, and the Orders tab has an
   Order type filter. Mock: a few of each */
const OTYPES=["Sales order","Samples","Warranty replacement","Export"];
(function seedOtype(){ ALL().filter(r=>r.ord&&!r.built).forEach((r,i)=>{ if(i%6===1){ r.otype="Samples"; r.nc=true; r.paidR=0; } else if(i%9===4){ r.otype="Warranty replacement"; r.nc=true; r.paidR=0; } else if(i%7===3) r.otype="Export"; else if(i%11===5) r.otype="Showroom order"; }); })();
const otypeOf=r=>r.otype||(r.nc?"Samples":"Sales order");
/* one Order type filter (Sam, Dec 8; Leslie asked where "order type" comes from, since New quote's Order Type is Residential or
   Commercial): production's Order Type is one M3 field (sp-fe quote-constants), grouped Residential, Commercial, Sample, Warranty,
   Miscellaneous (Showroom order, Employee sale), Liquidation and Boutique Partner, each with subtypes (Domestic, Export, UK…). So the
   Type pill (Residential / Commercial) and the Orders tab's Order type pill (Sales order, Samples, Warranty replacement, Export) were
   one field split in two; now they're one filter on Quotes and Orders, using production's groups. Export is a subtype, not a type.
   The build maps each group to its Type values and sends them in the list call's existing order_types parameter (p.type = ANY), the
   one today's Resi. / Com. chips use. Only groups with rows in the view are listed. Model room and Service parts (Leslie) are Project
   Element values, not order types, and wait for projects */
const OGROUPS=["Residential","Commercial","Samples","Warranty","Showroom order"];
/* Model room and Service parts (Sam, Dec 8; Leslie's list): not order types but M3's Project Element (ELNO), which QOM already syncs onto
   every order from M3's order header and returns in the list's rows (OrderPaginatedDTO element). SCs can't set it on a quote (the field
   needs the projects feature and a project), but CSS attaches project codes to big commercial jobs in M3 once they're orders, so orders
   can carry it. In the same filter, under its own heading, and only listed where orders have it. Needs a filter condition on the list
   call, and a count from Pauline of how many orders have an element. Mock: a few orders, mostly commercial */
const ELEMS=["Model room","Service parts"];
(function seedElem(){ let c=0,o=0; ALL().filter(r=>r.ord&&!r.built&&["Sales order","Export"].includes(otypeOf(r))).forEach(r=>{ if(r.type==="Commercial"){ if(c++%2===0) r.elem="Model room"; } else if(o++%5===2) r.elem="Service parts"; }); })();
const otMatch=x=>X.otypes.has(ogOf(x))||!!x.elem&&X.otypes.has(x.elem);
const ogOf=r=>{ const o=otypeOf(r); return o==="Samples"?"Samples":o==="Warranty replacement"?"Warranty":o==="Showroom order"?"Showroom order":r.type; };
/* payer, when it isn't the sold-to (Sam, Dec 3): the list leaves Payer out (Annie: they're the same), and Quick view shows it only when
   it differs, e.g. a contractor buys and the owner's company pays. Mock: a few commercial quotes and orders */
(function seedPayer(){ const PAY=["Hollis Park Development","Orchard Lane Homes","Meridian Hospitality Group"]; ALL().filter(r=>r.type==="Commercial"&&!r.built).forEach((r,i)=>{ if(i%5===2) r.payer=PAY[i%PAY.length]; }); })();
const payerOf=r=>r.built?(tfv("payer")||""):(r.payer||"");
const payDiff=r=>{ const p=payerOf(r); return p&&title(p).toLowerCase()!==title(r.cust||"").toLowerCase()?title(p):""; };
/* shipping status per line on orders (Sam, Dec 3; Annie checks shipped, picklist printed, backordered and FedEx tracking): each line
   is Shipped, Picklist printed or Backordered, as many unshipped as the order's unshipped share; the row sums it under Unshipped
   ("2 lines backordered") and Quick view lists it per line. Mock, from the order number */
const LSTAT=["Picklist printed","Backordered"];
function lineStats(x){ const ls=rowRooms(x).flatMap(r=>r.lines); if(!x.ord) return ls.map(()=>""); const n=ls.length, un=rowShip(x)>0?Math.max(1,Math.round(n*(x.shipR??0))):0, h=+String(x.ord).slice(-3);
  return ls.map((l,i)=>i<n-un?"Shipped":LSTAT[(h+i)%2]); }
function shipNote(x){ const st=lineStats(x), b=st.filter(t=>t==="Backordered").length, pk=st.filter(t=>t==="Picklist printed").length;
  return b?`<span class="p2 qlxbo">${b} ${b===1?"line":"lines"} backordered</span>`:pk?`<span class="p2">${pk} ${pk===1?"line":"lines"} picklist printed</span>`:""; }
/* Domestic or Export (Sam, Dec 3): production's Type reads "Residential Order Domestic"; the list showed only Resi. or Com. Quote rows
   add "Export" when it is (it changes tax and shipping), and Quick view's header reads the full type, "Residential · Domestic". An
   order's Export follows its order type. Mock: one open quote in eight is Export; 6000024967 reads its Order Subtype */
const subOf=r=>r.built?(/export/i.test(tfv("osub"))?"Export":"Domestic"):r.ord?(otypeOf(r)==="Export"?"Export":"Domestic"):(r.osub||"Domestic");
(function seedSub(){ QL.rows.filter(r=>!r.ord&&!r.built).forEach((r,i)=>{ if(i%8===5) r.osub="Export"; }); })();
/* sample and warranty quotes (Dec 8): in production a sample or warranty order starts as a quote with that Order Type, so the mock has
   a few, marked beside the date as orders are ("May 27 · Samples"), and the Order type filter can find them on Quotes too */
(function seedQType(){ QL.rows.filter(r=>!r.ord&&!r.built).forEach((r,i)=>{ if(i%13===4) r.otype="Samples"; else if(i%19===9) r.otype="Warranty replacement"; }); })();
const K=x=>x.id||"o"+x.ord; /* a row's key: its quote number, or its order number when there's no quote */

/* the open quote (6000024967) as the list sees it */
const tfv=k=>{ try{ return (TF&&TF[k])||""; }catch(e){ return ""; } };
const rowRooms=r=>r.built?S.quote.rooms.map(x=>({name:x.name,lines:x.lines.map(l=>{ const p=CAT.find(c=>c.sku===l.sku); return {sku:l.sku,name:p?pname(p):l.sku,qty:l.qty,unit:l.unit}; })})):r.rooms;
const rowAddr=r=>r.built?tfv("addr"):r.addrLive?(tfv("addr")||r.addr):r.addr;
const rowConv=r=>r.built?(tfv("conv")||QI.conv):r.conv;
/* specifier: the open quote reads its Primary Specifier Contact ("Dana Whitfield · Whitfield Design Studio") */
/* a project's quotes can name different specifiers (Leslie, Dec 8: "many times it will only be one"), so two mock projects get a
   second firm on some of their quotes, enough to show the "2 specifiers" case and no more */
(function seedSpec2(){ [["Harbor house",["Larkspur Interiors","Ana Lark"],2],["Lakeside spa",["Juniper House Design","Priya Raman"],1]].forEach(([p,f,n])=>{
  QL.rows.filter(r=>r.proj===p&&!r.built).slice(-n).forEach(r=>{ [r.specFirm,r.specName]=f; }); }); })();
const specOf=r=>{ if(r.built){ const v=tfv("aspec")||tfv("spec"); const [n,f]=String(v).split(" · "); return {firm:f||n||"",name:f?n:""}; } return {firm:r.specFirm||"",name:r.specName||""}; };
const lastByOf=x=>x.lastBy||x.sc;
const myEdOf=x=>x.myEd!==undefined?(x.myEd?{d:x.myEd,t:x.myEdT}:null):(x.sc===QL.ME&&x.edited&&lastByOf(x)===QL.ME?{d:x.edited,t:x.editedT}:null);
const tKey=(d,t)=>edKey({edited:d,editedT:t});
/* one timeline (Sam, Dec 3): each quote by your last edit if you've made one, otherwise by its last edit by anyone, so what you
   worked on recently comes first and the dates run down without a jump. Dec 1 to 3 your edits came first and the rest followed
   under a "Quotes you haven't edited · by their last edit" divider */
const mineKey=x=>{ const m=myEdOf(x); return m?tKey(m.d,m.t):edKey(x); };
const edKey=r=>r.edited?r.edited.slice(6)+r.edited.slice(0,2)+r.edited.slice(3,5)+(t=>{ const m=/^(\d+):(\d+) (AM|PM)$/.exec(t||""); return m?String((+m[1]%12+(m[3]==="PM"?12:0))*60+ +m[2]).padStart(4,"0"):"0000"; })(r.editedT):"";
const rowTotal=r=>rowRooms(r).reduce((a,x)=>a+x.lines.reduce((b,l)=>b+l.qty*l.unit,0),0);
const usd0=n=>"$"+Math.round(n).toLocaleString("en-US");

const TODAY=new Date(2026,10,24);
/* ---------- Date filter: one date per tab (Sam, Dec 3, from the Dec 1 sync). Leslie wants "all of my open quotes for the month of
   January" and uses the conversion date to follow up; nobody asked to filter by quote date, last edit or expiry (last edit is the
   sort, expiry is an action item and a sort). So Quotes filters the Est. conversion date, as "Est. conversion" ("Closing" until later on Dec 3, which could read as closed), and Orders the order date, as
   "Ordered", each with quick ranges, a month, and a custom range out of the way. Dec 1 to 3 it was one Date pill that first asked which
   date (Quote date, Last edited, Est. conversion, Expiration; Order date, Quote date). Presets count from the mock's today (Nov 24,
   2026). A row with no such date drops out. The filter is cleared when you change tab, since the date differs ---------- */
const DTF={quotes:[["conv","Est. conversion"]],orders:[["odate","Ordered"]]};
const dtField=t=>(DTF[t]||DTF.quotes)[0][0];
const dtVal=(x,f)=>f==="conv"?rowConv(x):f==="odate"?x.odate:"";
const mdyKey=s_=>s_?s_.slice(6)+s_.slice(0,2)+s_.slice(3,5):"", isoKey=s_=>s_?s_.replace(/-/g,""):"";
const ymdIso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const monthRange=(y,m)=>[ymdIso(new Date(y,m,1)),ymdIso(new Date(y,m+1,0))];
const Y0=TODAY.getFullYear(), M0=TODAY.getMonth();
const DTPRE={quotes:[["thism","This month",()=>monthRange(Y0,M0)],["nextm","Next month",()=>monthRange(Y0,M0+1)],["next3","Next 3 months",()=>[ymdIso(TODAY),ymdIso(new Date(Y0,M0+3,0))]]],
  orders:[["thism","This month",()=>monthRange(Y0,M0)],["lastm","Last month",()=>monthRange(Y0,M0-1)],["last90","Last 90 days",()=>{ const a=new Date(TODAY); a.setDate(a.getDate()-90); return [ymdIso(a),ymdIso(TODAY)]; }]]};
/* the month grid: the next 12 months for Closing (this one first), the last 12 for Ordered (this one first) */
const dtMonths=t=>Array.from({length:12},(_,i)=>new Date(Y0,M0+(t==="orders"?-i:i),1));
function dtOk(x,t){ if(!X.dt.from&&!X.dt.to) return true; const v=mdyKey(dtVal(x,dtField(t))); if(!v) return false; return (!X.dt.from||v>=isoKey(X.dt.from))&&(!X.dt.to||v<=isoKey(X.dt.to)); }
const fmtIso=s_=>new Date(s_+"T00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
function dtLabel(t){ const f=(DTF[t]||DTF.quotes)[0][1], {from,to,pre}=X.dt; const p_=(DTPRE[t]||[]).find(z=>z[0]===pre); if(p_) return f+": "+p_[1].replace(/^./,c=>c.toLowerCase());
  if(from&&to&&from.slice(8)==="01"){ const [a,b]=monthRange(+from.slice(0,4),+from.slice(5,7)-1); if(a===from&&b===to) return f+": "+new Date(from+"T00:00").toLocaleDateString("en-US",{month:"short",year:"numeric"}); }
  return f+": "+(from&&to?fmtIso(from)+" – "+fmtIso(to):from?"from "+fmtIso(from):"until "+fmtIso(to)); }
const pd=s=>new Date(+s.slice(6),+s.slice(0,2)-1,+s.slice(3,5));
const fmt=s=>pd(s).toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"});
const fmtS=s=>{ const d=pd(s); return d.toLocaleDateString("en-US",d.getFullYear()===TODAY.getFullYear()?{month:"short",day:"numeric"}:{month:"short",year:"numeric"}); }; /* "Oct 30" this year, "Dec 2025" before */
const daysTo=s=>Math.round((pd(s)-TODAY)/864e5);
const isStale=r=>!r.ord&&!r.arch&&!payOf(r)&&!(r.exp&&daysTo(r.exp)<0)&&STALE_OK(r.pipe)&&!!rowConv(r)&&daysTo(rowConv(r))<0;
/* the Sales Portal's "Closing in Next 2 Weeks": an open quote expected to convert in the next 14 days */
const isExp=r=>!r.ord&&!r.arch&&!r.oo&&!payOf(r)&&!!r.exp&&daysTo(r.exp)<0; /* a paid deposit means the client accepted, so a paid quote never reads as expired.
   Expired quotes show in the list (Sam, Nov 25), marked "Expired" under the date: production keeps them, Refresh Quote exists to
   revive them, and Residential quotes expire after 30 days, so hiding them would hide much of an SC's working list */
const isSent=r=>!!r.sent&&!r.ord&&!r.arch&&!payOf(r);
/* archived and Lost quotes are hidden by default (Leslie, Dec 1: Lost should just go away; Duplicates still matter). Picking
   Lost in Pipeline status, or "Show n lost or archived", brings them back */
const isHid=x=>!!x.arch||x.pipe==="Lost";
/* what the count row's link names: "lost", "archived" or "lost or archived", by what's actually hidden */
const hidLbl=r=>{ const a=r.some(x=>x.arch), l=r.some(x=>!x.arch&&x.pipe==="Lost"); return a&&l?"lost or archived":a?"archived":"lost"; };
/* archived quotes live in their own Archived view, never in the list (Sam, Dec 3: "if they're archived they shouldn't be in the list;
   there should be an archived folder"). X.arch now only shows Lost quotes ("Show 10 lost"); X.archV is the Archived view */
/* one place for both (Sam, Dec 3, later): Lost quotes sit with the archived ones in "Lost and archived", not as a "Show lost" toggle
   in the list, since Leslie treats them alike ("Lost should just pretty much archive"). Nothing is archived for it: a Lost quote keeps
   its status and stays editable, and changing it puts the quote back in the list. Ticking Lost in Pipeline status still shows them
   in the list */
const vis=x=>X.archV?isHid(x):!x.arch&&(x.pipe!=="Lost"||X.pipes.has("Lost"));
const pipeName=x=>x.pipe==="Lost"&&x.lost?"Lost · "+lostShort(x.lost):x.pipe;
/* expiring in 2 weeks (Sam, Dec 3; Leslie in the Dec 1 sync grouped "conversion date passed, closing in 2 weeks, and expires"): an open
   quote that expires in the next 14 days, so it can be followed up or refreshed before changes stop saving and its payment link dies */
const isExpSoon=r=>!r.ord&&!r.arch&&!payOf(r)&&STALE_OK(r.pipe)&&!!r.exp&&daysTo(r.exp)>=0&&daysTo(r.exp)<=14;
/* three more action items (Sam, Dec 3). No activity: an open Predictable or Feasible quote nobody has edited in 30 days (Leslie, Dec 1:
   "you totally forgot about Flatburn"; needs QOM-3571's last-saved time). Freight failed: M3 couldn't calculate freight, so it can't
   be sent (QOM already notifies it). Can't be sent: a blocker the SC may not have seen (discontinued or short lines, Autospec, or a
   block outside QOM); whether the list can know these before Send is for Pauline. Mock: x.frFail and x.blk on a few open quotes */
const openQ=r=>!r.ord&&!r.arch&&!payOf(r)&&STALE_OK(r.pipe);
const isQuiet=r=>openQ(r)&&["Predictable","Feasible"].includes(r.pipe)&&!!r.edited&&daysTo(r.edited)<=-30&&!(r.exp&&daysTo(r.exp)<0);
const isFrFail=r=>openQ(r)&&!!r.frFail;
const isBlocked=r=>openQ(r)&&!!r.blk;
const isSoon=r=>!r.ord&&!r.arch&&!payOf(r)&&!(r.exp&&daysTo(r.exp)<0)&&STALE_OK(r.pipe)&&!!rowConv(r)&&daysTo(rowConv(r))>=0&&daysTo(rowConv(r))<=14;
/* Quotes and Orders tabs (Sam, Nov 25): one page, one search across both, each tab with its own columns and quick filters.
   Quotes: quotes not converted yet (Lost and Duplicate included). Orders: converted quotes and orders with no QOM quote.
   Mock order data: order date, and how much is paid and still to ship (production's Orders list adds Amount Paid and
   Unshipped Product Value, QOM-3336). Mock only */
(function seedOrders(){ let s2=5; const r2=n=>{ s2=(s2*9301+49297)%233280; return Math.floor(s2/233280*n); };
  const md=d=>String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/"+d.getFullYear();
  ALL().filter(x=>x.ord).forEach(x=>{ x.paidR=[1,1,1,.5,.5,.3,0][r2(7)]; x.shipR=x.paidR===1?[0,0,0,.25][r2(4)]:[1,1,.6,.3][r2(4)];
    if(x.oo){ x.odate=x.date; return; } const d=pd(x.date); d.setDate(d.getDate()+5+r2(30)); if(d>=TODAY) d.setTime(TODAY-864e5*(1+r2(4))); x.odate=md(d); }); })();
const rowPaid=x=>!x.ord&&payOf(x)?Math.round(rowTotal(x)*.5):Math.round(rowTotal(x)*(x.paidR??0)), rowShip=x=>Math.round(rowTotal(x)*(x.shipR??0)); /* a paid quote with no order: the deposit (prepayments.payment_amount; mock 50%) */
const TABS={quotes:{name:"Quotes",one:"quote",
    icon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7.5A1.5 1.5 0 0 0 6 4.5v15A1.5 1.5 0 0 0 7.5 21h9a1.5 1.5 0 0 0 1.5-1.5V7z"/><path d="M14 3v4h4"/><path d="M13.7 11.1c-.3-.5-.9-.8-1.7-.8-.9 0-1.7.5-1.7 1.2 0 1.7 3.4.9 3.4 2.7 0 .7-.7 1.2-1.7 1.2-.8 0-1.5-.3-1.8-.9M12 9.4v.9M12 15.4v1"/></svg>'},
  orders:{name:"Orders",one:"order",
    icon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6.5h11M4 12h11M4 17.5h11"/><path d="M19 6.5h.01M19 12h.01M19 17.5h.01" stroke-width="2.6"/></svg>'},
  /* Projects (Dec 1): the folders that hold quotes and orders, on the same page (Leslie Petty) rather than a page of their own */
  projects:{name:"Projects",one:"project",
    icon:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>'}};
const tabOk=(x,t)=>t==="quotes"?!x.ord&&!payOf(x):t==="orders"?!!x.ord||!!payOf(x):false; /* a paid quote is an Orders row from payment (Sam, Dec 9) */
const isPend=x=>!x.ord&&!!payOf(x); /* paid, no order yet */
/* Delivery address is its own column (Sam, Dec 3): it was a grey line under the project, which read as the project's address and cut
   off the town. It's the quote's (or order's) Delivery Address from Shipping Information, street over town; QOM has no project address */
/* No Delivery address column, and Specifier and Customer as two columns (Sam, Dec 4, from Annie: the address may be the site, the GC or a
   freight forwarder, so it says less than the project name or description; and "Specifier / Customer" read as one or the other when
   they're often different parties). The address stays in search (a match shows under the description) and in Quick view */
const COLSQ=[["id","Quote"],["proj","Project"],["desc","Description"],["spec","Specifier"],["cust","Customer"],["pipe","Pipeline status"],["tot","Total"],["sc","Sales consultant"],["exp","Expires"],["mine","Last edited"]]; /* Last edited last (Sam, Dec 4, later; Expires was last for an hour) */
const COLSO=[["odate","Order"],["proj","Project"],["desc","Description"],["spec","Specifier"],["cust","Customer"],["tot","Total"],["paid","Paid"],["ship","Unshipped"],["sc","Sales consultant"]];
/* every sort a tab offers, in the Sort menu's order; a sort whose key is also a column makes that column's header sortable.
   More sorting (Dec 1, Leslie Petty): "we want to be able to click on the word project or description and have it sort by those
   names", and sort by expiration date, pipeline status, customer and specifier too. That reverses Nov 25's "only the columns worth
   sorting sort" (names and descriptions were left to search): Project, Description and Specifier now sort A to Z. Customer (sold-to)
   and Expiration date have no column; since the Sort menu went (Dec 1) they're second sorts in the Specifier and Quote headers (Dec 3).
   "edited" and "conv" have no way in now */
const SORTS={quotes:["mine","edited","id","proj","desc","spec","cust","pipe","tot","exp","conv"],orders:["odate","proj","desc","spec","cust","tot","paid","ship"]};
const SORTLBL={mine:"Last edited",edited:"Last edited by anyone",id:"Quote date",odate:"Order date",proj:"Project",desc:"Description",spec:"Specifier",cust:"Customer",pipe:"Pipeline status",tot:"Total",paid:"Paid",ship:"Unshipped",exp:"Expiration date",conv:"Est. conversion date"};
const TEXTSORT={proj:1,desc:1,spec:1,cust:1}; /* names: A to Z, ignoring case; a row with none sorts last either way */
/* no-total version (Nov 25): QOM stores no quote total today (QOM-3336), so if the build can't add one for v1, the list drops the Total
   column, the Total filter, its sort, and anything worked out from a total (Orders' "$X due" / "Paid in full" and the Balance due chip).
   Amount paid and unshipped value stay (both are stored on orders). Quick view keeps its subtotal: it loads the quote's lines anyway */
const COLS=()=>(X.tab==="orders"?COLSO:COLSQ).filter(c=>(X.tot||c[0]!=="tot")&&(showSC()||c[0]!=="sc")&&!(X.proj&&c[0]==="proj")); /* inside a project every row is that project, so no Project column (Sam, Dec 4) */
/* on Mine every row is yours, so Sales consultant goes and Description gets the room (Nov 25 audit) */
const showSC=()=>X.who!=="me";
const sortsFor=t=>SORTS[t].filter(k=>X.tot||k!=="tot");
/* each sortable column's first click is its most useful order (Sam, Nov 25): newest quote or order, highest amount, most likely
   pipeline status, soonest expiry; names A to Z (Dec 1). The arrow points that way, and the tooltip names what a click does */
const FIRST={mine:-1,id:-1,odate:-1,tot:-1,paid:-1,ship:-1,pipe:1,exp:1,edited:-1,proj:1,desc:1,spec:1,cust:1,conv:1};
const SORTSAY={mine:["least recent first","most recent first"],proj:["A to Z","Z to A"],desc:["A to Z","Z to A"],spec:["A to Z","Z to A"],cust:["A to Z","Z to A"],conv:["soonest first","latest first"],id:["oldest first","newest first"],odate:["oldest first","newest first"],tot:["lowest first","highest first"],paid:["lowest first","highest first"],ship:["lowest first","highest first"],pipe:["most likely first","least likely first"],exp:["soonest first","latest first"],edited:["least recent first","most recent first"]};
/* only amounts and your own dates reverse (Sam, Dec 3): Total, Last edited, Paid, Unshipped and Order date. Every other sort runs one
   way only (quote newest first, names A to Z, pipeline most likely first, expiry soonest first): a second click on it does nothing */
const REV={mine:1,edited:1,odate:1,tot:1,paid:1,ship:1};
const sortNext=k=>X.sort===k&&REV[k]?-X.dir:FIRST[k];
/* a header click: a new sort starts in its most useful order; the current one reverses if it can, otherwise stays. Returns whether it changed */
function setSort(k){ if(X.sort===k){ if(!REV[k]) return false; X.dir=-X.dir; } else { X.sort=k; X.dir=FIRST[k]; } return true; }
/* the Sort menu (Dec 1): every sort for the tab, the current one ticked with the way it runs; the others say how they'd start */
function renderSort(){ if(!q("#qlxSortW")) return; const ks=sortsFor(X.tab), say=k=>SORTSAY[k][(X.sort===k?X.dir:FIRST[k])>0?0:1], cur=SORTLBL[X.sort]||"";
  const b=q("#qlxSortW .qlxpb"); q("#qlxSortL").textContent="Sort: "+cur; b.title=`Sorted by ${cur.toLowerCase()}, ${say(X.sort)}`; b.setAttribute("aria-label",`Sort: ${cur}, ${say(X.sort)}`);
  q("#qlxSortPop").innerHTML=ks.map(k=>`<button type="button" class="qlxopt" role="option" data-qlxsortby="${k}" aria-selected="${X.sort===k}"${X.sort===k?` title="Sort ${SORTSAY[k][sortNext(k)>0?0:1]}"`:""}><span>${SORTLBL[k]}</span><em>${say(k)}</em><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></button>`).join(""); }
const VALS=[[0,"Any"],[10000,"Over $10,000"],[50000,"Over $50,000"],[100000,"Over $100,000"]];
const title=s=>String(s).toLowerCase().replace(/(^|[\s&-])([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const words=()=>X.q.toLowerCase().split(/\s+/).filter(Boolean);
const hl=(s,ws)=>{ let h=esc(s); ws.forEach(t=>{ h=h.replace(new RegExp("("+t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")+")","gi"),"<mark>$1</mark>"); }); return h; };
/* the Delivery address cell, on Quotes, Orders and Projects: street on top, the town and state beneath (split at the last comma; the ZIP is
   left off to keep the column narrow, and the full address is the tooltip); none yet reads "—", since it's only needed before sending */
const addrTd=(a,ws)=>{ const ad=String(a||"").trim(), i=ad.lastIndexOf(", "), st=i>0?ad.slice(0,i):ad, tw=i>0?ad.slice(i+2).replace(/\s+\d{5}(-\d{4})?$/,""):"";
  return `<td class="c-addr">${ad?`<span class="p1" title="${esc(ad)}">${hl(st,ws)}</span>${tw?`<span class="p2" title="${esc(ad)}">${hl(tw,ws)}</span>`:""}`:`<span class="p1 none" title="No delivery address yet">—</span>`}</td>`; };
/* done = green, always with a check and the word (design audit, Color in use) */
const DONE=`<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>`;
const IC={
  lock:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  search:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  chev:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  sort:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m7 15 5 5 5-5M7 9l5-5 5 5"/></svg>',
  up:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7M12 5v14"/></svg>',
  copy:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  plus:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  x:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
  eye:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  prev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/></svg>',
  next:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  cal:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  cash:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/></svg>',
  truck:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/></svg>',
  send:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M21 3 3 10.5l7.5 3L13.5 21z"/><path d="M21 3 10.5 13.5"/></svg>',
  arch:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8M10 12h4"/></svg>', /* Lucide archive */
  alert:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5h.01"/></svg>',
  alertS:'<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 7v6M12 16.5h.01"/></svg>', /* the 13px size for action items, beside cal, truck and clock (Dec 3) */
  left:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  folder:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>',
  chr:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
  clock:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
};

/* ---------- markup: sits inside #quotesPage, after v2's own title (which stays: setPage focuses it) ---------- */
const root=document.createElement("div"); root.className="qlx"; root.id="qlx";
root.innerHTML=`
  <button type="button" class="btn lg qlxnew" data-qlx="new">${IC.plus}New quote</button>
  <section class="hm-recent qlxrec qlxatn" id="qlxRec" aria-labelledby="qlxRecT"><div class="hm-rh"><h2 id="qlxRecT">Needs your attention</h2><button type="button" class="qlxrecx" data-qlx="attx" aria-label="Dismiss Needs your attention" title="Dismiss">${IC.x}</button></div><ul class="hm-rlist" id="qlxRecL"></ul></section>
  <section class="qlxph" id="qlxProj" hidden aria-labelledby="qlxProjT"></section>
  <section class="qlxph qlxarchh" id="qlxArch" hidden aria-labelledby="qlxArchT"><div class="qlxph-top"><button type="button" class="qlxback" data-qlx="archx">${IC.left}Quotes &amp; orders</button></div>
    <h2 id="qlxArchT" tabindex="-1">Lost and archived quotes</h2>
    <p class="qlxph-meta">Out of your pipeline. A lost quote goes back to Quotes when you change its pipeline status in Quick view; an archived one opens read-only until you unarchive it.</p></section>
  <div class="qlxtabs" role="tablist" aria-label="Quotes, orders or projects">${Object.entries(TABS).map(([k,t])=>`<button type="button" role="tab" class="qlxtab" id="qlxTab-${k}" data-qlxtab="${k}" aria-controls="qlxPanel">${t.icon}<span>${t.name}</span><em id="qlxTabN-${k}"></em></button>`).join("")}</div>
  <div id="qlxPanel" role="tabpanel">
  ${''/* the toolbar (Sam, Dec 4): under the tabs, so the search reads as scoped to the tab you're on. Row 1 finds: the search, and Lost and
     archived as a quiet link at the far right. Row 2 narrows: whose, then the filters. Every control 36px with the same radius */}
  <div class="qlxtools" role="search" aria-label="Search and filter">
  <div class="qlxtrow">
  <div class="qlxsearch">${IC.search}<input type="search" id="qlxQ" placeholder="Search quotes" aria-label="Search quotes" autocomplete="off"><button type="button" class="qlxqx" id="qlxQx" aria-label="Clear search" title="Clear search" hidden><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></div>
    <button type="button" class="qlxarchent" data-qlx="archv" hidden>${IC.arch}<span>Lost and archived</span><em></em></button>
  </div>
  <div class="qlxbar">
    <div class="qlxseg" role="group" aria-label="Whose quotes">${[["me","Mine"],["team","My team"],["all","Everyone"]].map(([v,l])=>`<button type="button" data-qlxwho="${v}" aria-pressed="false">${l}</button>`).join("")}</div>
    ${''/* no Type filter (Sam, Dec 1): residential and commercial quotes sit in one list, each row marked Resi. or Com. under its date.
       It was a toggle group, then a filter pill (Nov 25). Without commercial access, commercial quotes are still hidden (Kelli's rule).
       No Total filter either (Sam, Dec 1): the Total column stays and sorts highest first */}
    <div class="qlxpill" id="qlxPipeW"><button type="button" class="qlxpb" data-qlxpop="pipe" aria-expanded="false" aria-controls="qlxPipePop"><span id="qlxPipeL">Pipeline status</span>${IC.chev}</button>
      <div class="qlxpop" id="qlxPipePop" hidden role="group" aria-label="Pipeline status"></div></div>
    ${''/* Specifier and Date (Dec 1, SC feedback): Annie filters by the designer's name; Leslie wants "all of my open quotes for the month of January" */}
    <div class="qlxpill" id="qlxSpecW"><button type="button" class="qlxpb" data-qlxpop="spec" aria-expanded="false" aria-controls="qlxSpecPop"><span id="qlxSpecL">Specifier</span>${IC.chev}</button>
      <div class="qlxpop qlxspecpop" id="qlxSpecPop" hidden role="group" aria-label="Specifier"><div class="qlxpopq">${IC.search}<input type="search" id="qlxSpecQ" placeholder="Find a specifier" aria-label="Find a specifier" autocomplete="off"></div><div class="qlxspecl" id="qlxSpecList"></div><div id="qlxSpecF"></div></div></div>
    <div class="qlxpill" id="qlxDateW"><button type="button" class="qlxpb" data-qlxpop="date" aria-expanded="false" aria-controls="qlxDatePop"><span id="qlxDateL">Date</span>${IC.chev}</button>
      <div class="qlxpop qlxdatepop" id="qlxDatePop" hidden role="group" aria-label="Date"></div></div>
    <div class="qlxpill" id="qlxOtW"><button type="button" class="qlxpb" data-qlxpop="otype" aria-expanded="false" aria-controls="qlxOtPop"><span id="qlxOtL">Order type</span>${IC.chev}</button>
      <div class="qlxpop" id="qlxOtPop" hidden role="group" aria-label="Order type"></div></div>
    ${''/* no Action items filter (Sam, Dec 8; Annie: it repeated Home and the bell, which already show what's expiring and what to follow up,
       and the list is for finding a quote quickly by specifier, customer, description or project). The row notes stay */}
    <button type="button" class="qlxclear" data-qlx="clear" hidden>Clear filters</button>
  </div>
  </div>
  <div class="qlxphits" id="qlxProjHit" hidden></div>
  <p class="qlxalso" id="qlxAlso" hidden></p>
  <div class="qlxmeta"><div class="qlxcount" id="qlxCount" aria-live="polite"></div></div>
    ${''/* no Sort menu (Sam, Dec 1): the column headers sort; the list opens on Your last edit. Sorts with no column (Customer, Expiration date, Est. conversion date, Last edited by anyone) went with it */}
  <div class="qlxwrap"><table class="qlxt"><caption class="sr">Select a row to open it, or its Quick view button to see what's on it.</caption><thead><tr id="qlxHead"></tr></thead><tbody id="qlxAttBody" class="qlxattb" hidden></tbody><tbody id="qlxBody"></tbody></table></div>
  <div class="qlxfoot"><span aria-hidden="true"></span><nav class="qlxpager" id="qlxPager" aria-label="Pages"></nav>
    <div class="qlxsize"><span id="qlxSizeL">Rows per page</span><div class="qlxpill"><button type="button" class="qlxpb qlxsizeb" data-qlxpop="size" aria-haspopup="listbox" aria-expanded="false" aria-controls="qlxSizePop" aria-labelledby="qlxSizeL qlxSizeV"><span id="qlxSizeV">50</span>${IC.chev}</button>
      <div class="qlxpop qlxsizepop" id="qlxSizePop" hidden role="listbox" aria-labelledby="qlxSizeL">${[25,50,100].map(n=>`<button type="button" class="qlxopt" role="option" data-qlxsize="${n}" aria-selected="${n===50}"><span>${n}</span><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg></button>`).join("")}</div></div></div></div>
  </div>`;
q("#quotesPage").append(root);
/* New quote sits in the title row, opposite the title and centred on it (Sam, Nov 25: beside the search it read oddly) */
/* the triage button (Sam, Dec 4) sits there too, right-aligned and centred on the title; with the side nav, before New quote */
const triW=document.createElement("div"); triW.className="qlxtri"; triW.hidden=true;
triW.innerHTML=`<button type="button" class="btn ghost qlxtrib"><i class="qlxtrid" aria-hidden="true"></i><span>Needs your attention</span><span aria-hidden="true">·</span><span class="qlxtrin"></span></button><span class="qlxtri-err" hidden>Couldn’t check what needs your attention</span>`;
const triBtn=triW.querySelector("button");
(function(){ const h=q("#qlTitle"), b=root.querySelector(".qlxnew"); if(!h||!b) return;
  const row=document.createElement("div"); row.className="qlxhead"; h.before(row); row.append(h,triW,b); })();
/* Quick view: a panel from the right, over the list */
const qv=document.createElement("div"); qv.className="qlxqv"; qv.hidden=true;
qv.innerHTML=`<div class="qlxqvp" role="dialog" aria-modal="true" aria-labelledby="qlxQvT" id="qlxQvP"></div>`;
document.body.append(qv);

/* ---------- rows ---------- */
/* whose quotes, by who's signed in (Sam, Dec 3, from the Dec 1 sync): the three scopes mean different things for a residential SC
   and a commercial one, so they're named for what they cover. Annie (residential, Chicago showroom): her own quotes, her showroom,
   all residential. Leslie (commercial): her business unit, all of commercial, everyone (commercial and residential). A residential SC
   never sees commercial quotes (Kelli's rule; Leslie wants them visible to everyone, parked). Mock: the showroom and the business
   unit are both QL.TEAM. Whether QOM knows a user's showroom or business unit is for Pauline. Demo bar "Signed in as" */
const ROLES={resi:{me:"Mine",team:"Chicago showroom",all:"Everyone",allSay:"everyone's"},com:{me:"Mine",team:"Commercial West",all:"Everyone",allSay:"everyone's"}};
/* commercial scopes (Sam, Dec 8, from the SCs' written comment on the Dec 1 sync): Mine is the CMM's own quotes (their associate number),
   the middle option is named for their business unit ("Commercial West"; junior CMMs join the same unit), and Everyone is commercial
   and residential together. "All commercial" isn't a scope: it's Everyone with Order type: Commercial. Which field "Mine" matches (sales consultant, Responsible or creator) and how QOM knows a unit are for Pauline. */
/* Kelli (QOM-3336, Dec 9): residential SCs can see commercial quotes and orders in search, but never open them or see their line prices
   or margins; a total is fine. So a residential SC's third scope is Everyone, as a commercial SC's is, and a commercial row there is
   locked: its number isn't a link, Quick view shows the facts and total only, and nothing opens it. Mine and the showroom stay residential */
const lockX=x=>X.role!=="com"&&x.type==="Commercial";
const LOCKT="Commercial: you can see who's on it and its total, but residential consultants can't open it or see its prices";
const inScope=(x,who=X.who)=>X.role==="com"?(who==="all"||x.type==="Commercial"&&(who==="me"?x.sc===QL.ME:QL.TEAM.includes(x.sc))):(who==="all"&&x.type==="Commercial")||x.type!=="Commercial"&&(who==="all"||(who==="me"?x.sc===QL.ME:QL.TEAM.includes(x.sc)));
function matchesBase(x){ return (X.com||x.type!=="Commercial")&&(!!X.proj||inScope(x))&&(!X.type||x.type===X.type); }
/* the search and the shared filters (whose, type, total) cover both tabs; each tab adds its own quick filters */
/* search reaches inside a quote's or order's lines (Sam, Dec 3; Leslie, Dec 1: a client needs a new handle for an Easton faucet, so
   she finds the order for that item): a word that matches no field can match a line's product name or item number, and the row says
   which line ("Includes …"). Whether the real search can look inside lines is for Pauline */
const baseHay=x=>[x.id,x.oq,x.ord,x.proj,rowAddr(x),x.desc,specOf(x).firm,specOf(x).name,x.cust,x.payer,x.m3,x.sc].map(v=>String(v||"").toLowerCase()).join(" \u0001 ");
const lineHay=x=>rowRooms(x).flatMap(r=>r.lines.map(l=>(l.name+" "+l.sku).toLowerCase())).join(" \u0001 ");
function lineHit(x,ws){ if(!ws.length) return null; const b=baseHay(x), miss=ws.filter(w=>!b.includes(w)); if(!miss.length) return null;
  const ls=rowRooms(x).flatMap(r=>r.lines); return ls.find(l=>miss.every(w=>(l.name+" "+l.sku).toLowerCase().includes(w)))||ls.find(l=>miss.some(w=>(l.name+" "+l.sku).toLowerCase().includes(w)))||null; }
const incLine=(x,ws)=>{ const l=lineHit(x,ws); return l?`<span class="p2 qlxinc" title="Includes ${esc(l.name)} · ${esc(l.sku)}">Includes ${hl(l.name,ws)} · ${hl(l.sku,ws)}</span>`:""; };
function rowsFor(t,withHidden){ const ws=words();
  return ALL().filter(x=>tabOk(x,t)&&(!X.proj||x.proj===X.proj)&&(t!=="quotes"||withHidden||vis(x))&&matchesBase(x)&&(!X.val||rowTotal(x)>X.val)
    &&(!X.specs.size||X.specs.has(specOf(x).firm))&&dtOk(x,t)&&(!X.otypes.size||otMatch(x))
    &&(t!=="quotes"||(!X.pipes.size||X.pipes.has(x.pipe))&&!(x.pipe==="Lost"&&X.lostX.has(x.lost)))
    &&ws.every(w=>baseHay(x).includes(w)||lineHay(x).includes(w))); }
function rowsX(){ const ws=words(); let r=rowsFor(X.tab);
  const ymd=s=>s?s.slice(6)+s.slice(0,2)+s.slice(3,5):"";
  /* "Quote" sorts by date, so orders with no quote fall in among the quotes; rows with no pipeline status, expiry or conversion date sort last; so do paid quotes by expiry, since a paid quote never expires */
  const k=X.sort, key=v=>k==="id"?(X.tab==="orders"&&v.oo?(X.dir>0?"9":"0"):ymd(v.date)+K(v)):k==="odate"?ymd(v.odate||payOf(v)?.date||"")+(v.ord||""):k==="paid"?rowPaid(v):k==="ship"?rowShip(v):k==="exp"?(v.exp&&!payOf(v)?ymd(v.exp):(X.dir>0?"9":"0")):k==="conv"?(rowConv(v)?ymd(rowConv(v)):(X.dir>0?"9":"0")):k==="edited"?edKey(v):k==="mine"?mineKey(v):k==="pipe"?(RANK[v.pipe]??(X.dir>0?99:-1)):k==="tot"?rowTotal(v):String(v[k]||"").toLowerCase();
  /* exact quote or order number first, then the chosen sort */
  const exact=v=>ws.length===1&&(v.id===ws[0]||v.ord===ws[0])?0:1;
  /* names (Dec 1): A to Z as people read it (case, accents and "&" don't matter, numbers in order); a row with no name sorts last either way */
  const name=v=>String((k==="proj"?v.proj:k==="desc"?v.desc:k==="spec"?specOf(v).firm:k==="cust"?v.cust:"")||"").trim();
  const cmp=TEXTSORT[k]?(a,b)=>{ const x=name(a), y=name(b); return !x!==!y?(x?-1:1):x.localeCompare(y,"en",{sensitivity:"base",numeric:true})*X.dir; }
    :(a,b)=>key(a)<key(b)?-X.dir:key(a)>key(b)?X.dir:0;
  return [...r].sort((a,b)=>exact(a)-exact(b)||cmp(a,b)||(a.id<b.id?1:-1)); }
let shown=[]; /* the current page's rows, for Quick view's previous and next */

/* ---------- projects (Dec 1, Leslie Petty): a project is the folder for a job, holding its quotes and orders, with one specifier and
   often several purchasers ("Four Seasons Telluride": 10 orders, 4 purchasers, open quotes still going). Q2O listed projects by
   recent activity, so a project came back to the top when any of its quotes was edited. Production has a Projects page (name,
   type, address, designer, M3 project ID, its quotes, orders and invoices) that almost nobody opens (PostHog: 25 views in 30 days)
   and commercial can't set a project code in QOM during the quote phase (it breaks the sync), so here a project is the quotes'
   project name. Whether the build can group by a real project id is for Pauline. ---------- */
const actKey=x=>{ const o=x.ord&&x.odate?x.odate.slice(6)+x.odate.slice(0,2)+x.odate.slice(3,5)+"0000":"", e=edKey(x); return o>e?o:e; };
function actLabel(k){ if(!k) return "—"; const d=k.slice(4,6)+"/"+k.slice(6,8)+"/"+k.slice(0,4); return d==="11/24/2026"?"Today":d==="11/23/2026"?"Yesterday":fmtS(d); }
function projSummary(p,rs){ const quotes=rs.filter(x=>!x.ord), open=quotes.filter(x=>!isHid(x)), orders=rs.filter(x=>x.ord), lead=rs.find(x=>x.built)||rs[0];
  return {name:p,rows:rs,quotes,open,orders,buyers:[...new Set(rs.map(x=>title(x.cust)))],spec:specOf(lead),specs:[...new Map(rs.map(specOf).filter(v=>v.firm).map(v=>[v.firm,v])).values()],addr:rowAddr(lead)||rs.map(rowAddr).find(Boolean)||"",addrs:[...new Set(rs.map(rowAddr).filter(Boolean))],m3:(rs.find(x=>x.m3)||{}).m3||"",
    type:rs.some(x=>x.type==="Commercial")?(rs.some(x=>x.type!=="Commercial")?"Residential and commercial":"Commercial"):"Residential",act:rs.map(actKey).sort().pop()||"",openTot:open.reduce((a,x)=>a+rowTotal(x),0),
    mine:rs.some(x=>x.sc===QL.ME),team:rs.some(x=>QL.TEAM.includes(x.sc))}; }
function projOf(p){ return projSummary(p,ALL().filter(x=>x.proj===p&&!x.oo&&(X.com||x.type!=="Commercial"))); } /* the header counts what the tabs show (Sam, Dec 4): a residential SC never sees commercial work (Kelli's rule), so it isn't counted, listed as a purchaser or named in the type either */
/* a project is Mine (or My team's) when one of its quotes or orders is; search looks across everything in it */
function projList(){ const ws=words(), m=new Map();
  ALL().forEach(x=>{ if(!x.proj||x.oo||!(X.com||x.type!=="Commercial")) return; if(!m.has(x.proj)) m.set(x.proj,[]); m.get(x.proj).push(x); });
  return [...m].map(([p,rs])=>projSummary(p,rs)).filter(P=>P.rows.some(x=>inScope(x))&&(!X.specs.size||P.specs.some(v=>X.specs.has(v.firm))||X.specs.has("")&&!P.specs.length)
    &&ws.every(w=>[P.name,...P.addrs,...P.specs.flatMap(v=>[v.firm,v.name]),P.m3,...P.rows.flatMap(x=>[x.id,x.ord,x.cust,x.desc,x.sc])].some(v=>String(v||"").toLowerCase().includes(w))))
    .sort((a,b)=>a.act<b.act?1:a.act>b.act?-1:0); } /* most recent activity first, as Q2O */
function openProject(p){ if(!p) return; if(!X.proj) X.projFrom=X.tab; X.proj=p; X.q=""; q("#qlxQ").value=""; syncQx(); X.found=""; X.page=1; closePops();
  const t=rowsFor("quotes").length?"quotes":"orders"; if(X.tab!==t){ X.sortBy[X.tab]=[X.sort,X.dir]; X.tab=t; [X.sort,X.dir]=X.sortBy[t]; }
  render(); q("#qlxProjT")?.focus({preventScroll:false}); }
function closeProject(toList){ const p=X.proj; X.proj=""; X.page=1; if(toList) setTab("projects"); else if(X.projFrom&&X.projFrom!==X.tab) setTab(X.projFrom); else render();
  if(toList) root.querySelector(`tr[data-qlxprow="${CSS.escape(p)}"]`)?.focus(); }

/* ---------- Needs your attention (Dec 1): replaces Pick up where you left off on the list, which the Last edited sort now covers
   (the top rows are where you left off). The SCs asked for a list of what to follow up today (Leslie: "here's my follow-up for the
   day"; a more serious name than "pick up where you left off"). Your own open quotes, worst first:
   Paid, order held (M3 rejected the order; a CSS releases it); a payment link that won't work because the quote expired, or will
   stop working soon (Josh Maunu, Oct 28: the link dies with the quote); Conv. date passed; Expired (Annie: you only find out when a
   save fails); Awaiting payment (Kelli's "follow-ups for unpaid deposits", now SC-facing, Nov 19); Closing in 2 weeks.
   Not here yet: freight that failed, quotes blocked outside QOM (open in M3, migrated, Manual Terms), and orders (balance due,
   backordered lines), which CSS manages. ---------- */
/* one reason per quote, the most urgent, and the box runs most urgent first (Sam, Dec 3): money stuck, then what stops the quote
   being sent or saved, then dates running out, then follow-ups. Within a reason, the nearest deadline or the longest wait first (u) */
/* the triage reasons (Sam, Dec 4): exactly three, most urgent first. Money stuck; the quote expiring in the next 14 days or expired in
   the last 14 (older expired quotes have gone cold; a payment link out makes an expired one red); the conversion date more than 14
   days past (the list's row note uses the same threshold). The rest (can't be sent, freight failed, awaiting payment, closing soon,
   no activity) were in the Action items filter, removed Dec 8 (Sam). k: the Action items option that showed it, unused since */
function attnTri(x){ const p=payOf(x), dE=x.exp?daysTo(x.exp):NaN, cv=rowConv(x), link=isSent(x);
  /* l: the status; t: the table's short action; a: the flyout's recommended action; w and n: the flyout's supporting context (Sam, Dec 4) */
  if(p&&p.st==="held") return {r:0,u:0,s:"red",ic:IC.cash,l:"Paid, order not created",t:"Contact CSS",w:`Paid ${usd0(rowPaid(x))}, waiting since ${fmtS(p.date)}. M3 didn’t create the order (${HELD_WHY}).`,a:"Ask your CSS to release the order in M3. The quote is read-only until then.",n:"The client was told to contact you if they don’t get a confirmation within 24 hours.",k:"paid"};
  if(isExpSoon(x)) return {r:1,u:dE,s:"amber",ic:IC.clock,l:dE===0?"Expires today":`Expires in ${dE} ${dE===1?"day":"days"}`,t:"Refresh quote",w:link?"A payment link is out: the client can’t pay after it expires.":"After it expires, changes won’t save until it’s refreshed.",a:`Refresh the quote before it expires on ${fmtS(x.exp)}.`,k:"expsoon"};
  if(isExp(x)&&dE>=-14) return {r:1,u:(link?-1000:0)+dE,s:link?"red":"amber",ic:IC.clock,l:`Expired ${fmtS(x.exp)}`,t:"Refresh quote",w:link?"A payment link is out: the client can’t pay.":"Changes won’t save until it’s refreshed.",a:"Refresh the quote to revive it.",k:"exp"};
  if(isStale(x)&&daysTo(cv)<-14) return {r:2,u:daysTo(cv),s:"amber",ic:IC.cal,l:"Conv. date passed",t:"Update date or status",w:`Expected to convert ${fmtS(cv)}.`,a:"Update the Est. conversion date or the pipeline status.",k:"stale"};
  return null; }
function attnOf(x){ if(TRI) return attnTri(x); const p=payOf(x), dE=x.exp?daysTo(x.exp):NaN, cv=rowConv(x), dC=cv?daysTo(cv):NaN, dQ=x.edited?-daysTo(x.edited):0;
  if(p&&p.st==="held") return {r:0,u:0,s:"red",ic:IC.cash,l:"Paid, order not created",w:`Paid ${usd0(rowPaid(x))}, waiting since ${fmtS(p.date)}. M3 didn’t create the order (${HELD_WHY}).`,a:"Ask your CSS to release the order in M3"};
  if(isSent(x)&&dE<0) return {r:1,u:dE,s:"red",ic:IC.send,l:"Payment link won’t work",w:`Sent ${fmtS(x.sent.date)}. The quote expired ${fmtS(x.exp)}.`,a:"Refresh the quote and send a new link"};
  if(isBlocked(x)) return {r:2,u:0,s:"red",ic:IC.alertS,l:"Can’t be sent",w:x.blk+".",a:"Open the quote to fix it"};
  if(isFrFail(x)) return {r:3,u:0,s:"red",ic:IC.truck,l:"Freight failed",w:`${fmtS(x.frFail)}. M3 couldn’t find a freight rate for the delivery address.`,a:"Check the address and calculate again"};
  if(isSent(x)&&dE<=7) return {r:4,u:dE,s:"amber",ic:IC.send,l:"Payment link expires soon",w:`It stops working when the quote expires ${fmtS(x.exp)}.`,a:"Follow up with the client"};
  if(isExp(x)) return {r:5,u:dE,s:"amber",ic:IC.clock,l:"Expired",w:`Expired ${fmtS(x.exp)}. Changes won’t save until it’s refreshed.`,a:"Refresh Quote to revive it"};
  if(isExpSoon(x)) return {r:6,u:dE,s:"amber",ic:IC.clock,l:dE===0?"Expiring today":`Expiring in ${dE} ${dE===1?"day":"days"}`,w:`Expires ${fmtS(x.exp)}. After that, changes won’t save until it’s refreshed.`,a:"Follow up, or refresh it"};
  if(isStale(x)) return {r:7,u:dC,s:"amber",ic:IC.clock,l:"Conv. date passed",w:`Expected to convert ${fmtS(cv)}.`,a:"Update the date or the status"};
  if(isSent(x)) return {r:8,u:daysTo(x.sent.date),s:"amber",ic:IC.send,l:"Awaiting payment",w:`Link sent ${fmtS(x.sent.date)}. Deposit ${usd0(rowTotal(x)*x.sent.depR)} not paid.`,a:"Follow up with the client"};
  if(isSoon(x)) return {r:9,u:dC,s:"info",ic:IC.cal,l:"Closing in 2 weeks",w:`Expected to convert ${fmtS(cv)}.`,a:"Check in with the client"};
  if(isQuiet(x)) return {r:10,u:-dQ,s:"info",ic:IC.clock,l:`No activity for ${dQ} days`,w:`Last edited ${fmtS(x.edited)}.`,a:"Check in, or update the status"};
  return null; }
/* your own open quotes that the first scope covers (Sam, Dec 4): a commercial SC's are commercial, so the residential quotes the mock
   user also owns no longer show over Mine's commercial list */
function attnList(){ return QL.rows.filter(x=>x.sc===QL.ME&&!x.ord&&!isHid(x)&&inScope(x,"me")&&(X.com||x.type!=="Commercial")).map(x=>({x,a:attnOf(x)})).filter(o=>o.a)
  .sort((m,n)=>m.a.r-n.a.r||m.a.u-n.a.u||(edKey(m.x)<edKey(n.x)?1:-1)); }
/* two columns (Sam, Dec 3): what the quote is and what needs doing; no quote number, since SCs never have it (Leslie, Dec 1 sync). The
   name falls back from the project to the quote description (what SCs use as the project name today), then the specifier, then the
   sold-to customer, which every quote has; the line beneath is the next of specifier and customer not already used. The quote
   number is in the tooltip and read out to screen readers */
/* the Project column used the same fallback for a few hours (Sam, Dec 3), then dropped it the same day (Sam): a quote with no project
   name shows a grey "—", as Description and Delivery address do when empty, since the fallback repeated the description or specifier
   from the next columns. The Project sort puts those rows last. Quick view's title still falls back, since it needs a name */
const rowName=x=>attnName(x)[0];
const attnName=x=>{ const sp=specOf(x).firm, cu=title(x.cust||""), n=x.proj||x.desc;
  return n?[n,sp||cu]:sp?[sp,cu]:[cu||"Quote "+x.id,""]; };
const attnRow=({x,a})=>{ const [n,sub]=attnName(x); return `<li><button type="button" class="hm-row qlxat-row" data-hmq="${x.id}" title="Quote ${x.id} · ${esc(x.type)}" aria-label="Quote ${x.id}, ${esc(n)}: ${esc(a.l)}. ${esc(a.w)}">
    <span class="hm-rp"><b>${esc(n)}</b>${sub?`<small>${esc(sub)}</small>`:""}</span>
    <span class="qlxat ${a.s}">${a.ic}<span><b>${a.l}</b><small>${a.w}</small></span></span>
    <span class="qlxat-act">${a.a}</span>
    <span class="hm-rc" aria-hidden="true">${IC.chr}</span></button></li>`; };
window.qomAttention={list:attnList,html:n=>attnList().slice(0,n).map(attnRow).join("")};

function pipeCell(x,att){ if(x.oo) return `<span class="qlxsrc">Order</span><span class="p2" title="${esc((OQ[x.qk]?.tip||x.src)+(x.oq?`: quote ${x.oq}`:""))}">${esc(x.src)}</span>`;
  /* a paid quote (only in the Needs attention group now; its row is on Orders): the Order tag in place of the pipeline status, which no longer matters (Sam, Dec 9) */
  if(isPend(x)) return `<span class="qlxsrc" title="Paid: it's on the Orders tab">Order</span>`+(att?attNote(att):payNote(payOf(x)));
  const d=PIPE[RANK[x.pipe]];
  /* in the table the likelihood is a tooltip (it made the table too wide at 1440px); the filter shows it in full */
  return `<span class="qlxpipe ${d[2]}"${d[1]?` title="${x.pipe} (${d[1]})"`:x.lost?` title="${esc(x.lost)}"`:""}><i aria-hidden="true"></i>${esc(pipeName(x))}${d[1]?`<span class="sr"> (${d[1]})</span>`:""}</span>`
    /* one note under the status, the one that needs attention first */
    +(att?attNote(att)/* the reason under the status, in its colour (Sam, Dec 4, later; it had its own line under the row for a few hours) */:x.arch?`<span class="p2 archt" title="Archived ${fmt(x.arch.date)}">${IC.arch}Archived<span class="sr"> ${fmt(x.arch.date)}</span></span>`
    :payOf(x)?payNote(payOf(x))
    :isSent(x)?`<span class="p2 sentn" title="Sent to the client ${fmt(x.sent.date)} with a payment link. Deposit ${usd0(rowTotal(x)*x.sent.depR)} not paid yet.">${IC.send}Awaiting payment<span class="sr">: sent ${fmt(x.sent.date)}, deposit ${usd0(rowTotal(x)*x.sent.depR)} not paid</span></span>`
    :isStale(x)&&daysTo(rowConv(x))<-14?`<span class="p2 stale" title="Estimated conversion date was ${fmt(rowConv(x))}. Update the date or the status so the forecast stays right.">${IC.clock}Conv. date passed</span>`:""); }
/* the reason under the status in the top-of-list group: icon and label in its status colour, the detail and next step as a tooltip */
const attNote=a=>`<span class="p2 qlxattr ${a.s}" title="${esc(a.w+" "+a.a)}">${a.ic}${a.l}<span class="sr">: ${esc(a.w+" "+a.a)}</span></span>`;
const payNote=p=>p.st==="held"
  ?`<span class="p2 paid held" title="Paid, waiting since ${fmt(p.date)}. M3 didn’t create the order (${HELD_WHY}). The quote is read-only until your CSS releases the order in M3.">${IC.cash}Paid, order not created</span>`
  :`<span class="p2 paid" title="Paid ${fmt(p.date)} at ${p.time}. M3 is creating the order; its number shows here when it's ready. The quote is read-only.">${IC.cash}Paid, creating the order</span>`;
/* loading and error (Nov 25): the real list asks the server on every search, filter, sort and page change. Demo bar "List data":
   Normal (instant), Slow (about 1.3 s) or Error. The first load shows skeleton rows; later loads keep the last rows, dimmed, under a
   thin progress bar, so the table doesn't jump while you type. An error keeps the search and filters and offers Try again (which works
   the second time, as a dropped connection would). Screen readers hear "Loading quotes" and the result count through the count row */
const LD={mode:"ok",busy:false,err:false,sig:null,errSig:null,want:null,retried:false,prev:null,t:null};
const lsig=()=>JSON.stringify([X.tab,X.q,X.who,X.type,[...X.specs],X.dt,[...X.pipes],[...X.lostX],[...X.otypes],X.arch,X.archV,X.expd,X.com,X.tot,X.val,X.sort,X.dir,X.size,X.page]);
/* a set filter says what it filters and what it's set to ("Status: Possible"), with an × that removes just that filter */
const XBTN=k=>`<button type="button" class="qlxx" data-qlxclr="${k}" aria-label="Remove ${k==="type"?"Type":k==="pipe"?"Pipeline status":k==="spec"?"Specifier":k==="otype"?"Order type":k==="date"?"Date":"Total"} filter" title="Remove filter"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>`;
function pillX(id,k,on){ const w=q(id); let b=w.querySelector(".qlxx"); if(on&&!b) w.insertAdjacentHTML("beforeend",XBTN(k)); else if(!on&&b) b.remove(); }
/* the search says what it searches, for the tab you're on (Sam, Dec 4) */
const QPH={quotes:"Search quotes",orders:"Search orders",projects:"Search projects"};
function syncPh(){ const i=q("#qlxQ"); if(!i) return; const ph=X.archV?"Search lost and archived quotes":X.proj?`Search this project's ${X.tab}`:QPH[X.tab]; if(i.placeholder!==ph){ i.placeholder=ph; i.setAttribute("aria-label",X.archV?"Search lost and archived quotes":`Search ${X.proj?"this project's ":""}${X.tab}`); } }
/* separate pages (Sam, Dec 4, behind a switch): with no tabs, a search says what it also finds on the other pages,
   and a click there carries the search over */
function syncAlso(nCur){ const el=q("#qlxAlso"); if(!el) return; const on=(X.pages||(X.split&&X.tab==="projects"))&&!X.proj&&!X.archV&&!!X.q;
  const hs=on?Object.keys(TABS).filter(k=>k!==X.tab&&!(V1&&k==="projects")).map(k=>[k,k==="projects"?projList().length:rowsFor(k).length]).filter(([,n])=>n):[];
  el.hidden=!hs.length; el.innerHTML=hs.length?`Also matching “${esc(X.q)}”: `+hs.map(([k,n])=>`<button type="button" data-qlxtab="${k}">${n.toLocaleString("en-US")} ${n===1?TABS[k].one:TABS[k].name.toLowerCase()}</button>`).join('<span aria-hidden="true"> · </span>'):""; }
function syncTabs(nCur){ syncPh(); syncAlso(nCur); Object.keys(TABS).forEach(k=>{ const b=q("#qlxTab-"+k), n=k===X.tab?nCur:k==="projects"?projList().length:rowsFor(k).length;
    b.hidden=k==="projects"&&(!!X.proj||!!X.split||V1); b.setAttribute("aria-selected",String(k===X.tab)); b.tabIndex=k===X.tab?0:-1;
    q("#qlxTabN-"+k).textContent=n.toLocaleString("en-US"); b.setAttribute("aria-label",`${TABS[k].name}, ${n}${X.q?" matching":""}`); }); }
/* Specifier and Date pills: labels, ×, the specifier list (filtered by its own search box) and the date popover */
function renderSpecPill(){ const ns=X.specs.size, w=q("#qlxSpecW"); w.classList.toggle("on",ns>0);
  q("#qlxSpecL").textContent=ns===0?"Specifier":ns===1?"Specifier: "+([...X.specs][0]||"No specifier"):`Specifier: ${ns} selected`; pillX("#qlxSpecW","spec",ns>0); renderSpecList(); }
function renderSpecList(){ const cnt=new Map(), t=X.specQ.toLowerCase().trim();
  const rows=X.tab==="projects"?projList().map(P=>({f:P.spec.firm})):ALL().filter(x=>matchesBase(x)&&tabOk(x,X.tab)&&(X.tab!=="quotes"||vis(x))&&(!X.proj||x.proj===X.proj)).map(x=>({f:specOf(x).firm}));
  rows.forEach(({f})=>{ if(f) cnt.set(f,(cnt.get(f)||0)+1); }); X.specs.forEach(f=>{ if(f&&!cnt.has(f)) cnt.set(f,0); });
  /* "No specifier" (Sam, Dec 3): rows with none, such as orders keyed straight into M3, would otherwise vanish whenever the filter is
     set; it's the key "" and sits last, shown when there are any or it's ticked */
  const nNone=rows.filter(({f})=>!f).length;
  const L=[...cnt].filter(([f])=>!t||f.toLowerCase().split(/[\s&]+/).some(p_=>p_.startsWith(t))||f.toLowerCase().includes(t))
    .sort((a,b)=>(X.specs.has(b[0])-X.specs.has(a[0]))||b[1]-a[1]||a[0].localeCompare(b[0]));
  const noneOpt=(nNone||X.specs.has(""))&&(!t||"no specifier".includes(t))?`<label class="qlxopt qlxspecnone"><input type="checkbox" data-qlxspec=""${X.specs.has("")?" checked":""}><span>No specifier</span><em>${nNone}</em></label>`:"";
  q("#qlxSpecList").innerHTML=L.length||noneOpt?L.map(([f,n])=>`<label class="qlxopt"><input type="checkbox" data-qlxspec="${esc(f)}"${X.specs.has(f)?" checked":""}><span>${esc(f)}</span><em>${n}</em></label>`).join("")+noneOpt
    :`<p class="qlxpopnone">No specifier matches “${esc(X.specQ)}”.</p>`;
  q("#qlxSpecF").innerHTML=X.specs.size?`<div class="qlxpopf"><button type="button" data-qlxclr="spec">Clear</button></div>`:""; }
function renderOtPill(){ const w=q("#qlxOtW"), n=X.otypes.size; w.hidden=X.tab==="projects"; w.classList.toggle("on",n>0);
  q("#qlxOtL").textContent=n===0?"Order type":n===1?"Order type: "+[...X.otypes][0]:`Order type: ${n} selected`; pillX("#qlxOtW","otype",n>0);
  if(w.hidden) return; const keep=new Set(X.otypes); X.otypes.clear(); const base=rowsFor(X.tab); keep.forEach(v=>X.otypes.add(v)); /* counts match the tab, with every other filter and the search */
  const opt=([o,c])=>`<label class="qlxopt"><input type="checkbox" data-qlxot="${o}"${X.otypes.has(o)?" checked":""}><span>${o}</span><em>${c}</em></label>`;
  const opts=OGROUPS.map(o=>[o,base.filter(x=>ogOf(x)===o).length]).filter(([o,c])=>c||X.otypes.has(o));
  const els=ELEMS.map(o=>[o,base.filter(x=>x.elem===o).length]).filter(([o,c])=>c||X.otypes.has(o));
  q("#qlxOtPop").innerHTML=(opts.length||els.length?opts.map(opt).join("")+(els.length?`<p class="qlxpoph qlxotel" id="qlxOtElH">Project element</p><div role="group" aria-labelledby="qlxOtElH">${els.map(opt).join("")}</div>`:""):`<p class="qlxpopnone">Nothing to filter here.</p>`)
    +(n?`<div class="qlxpopf"><button type="button" data-qlxclr="otype">Clear</button></div>`:""); }
function renderDatePill(){ const on=!!(X.dt.from||X.dt.to), w=q("#qlxDateW"), f=(DTF[X.tab]||DTF.quotes)[0][1]; w.hidden=X.tab==="projects"; w.classList.toggle("on",on);
  q("#qlxDateL").textContent=on?dtLabel(X.tab):f; pillX("#qlxDateW","date",on); w.querySelector(".qlxpop").setAttribute("aria-label",f); renderDatePop(); }
function renderDatePop(){ const t=X.tab, pres=DTPRE[t]||DTPRE.quotes, ms=dtMonths(t);
  const isM=d=>{ const [a,b]=monthRange(d.getFullYear(),d.getMonth()); return !X.dt.pre&&X.dt.from===a&&X.dt.to===b; };
  const custom=X.dt.custom||((X.dt.from||X.dt.to)&&!X.dt.pre&&!ms.some(isM));
  const ml=d=>d.toLocaleDateString("en-US",d.getFullYear()===Y0?{month:"short"}:{month:"short",year:"numeric"});
  q("#qlxDatePop").innerHTML=`<p class="qlxpoph">${t==="orders"?"Ordered":"Expected to convert"}</p>
    <div class="qlxdtpre" role="group" aria-label="Quick ranges">${pres.map(([k,l])=>`<button type="button" data-qlxdtp="${k}" aria-pressed="${X.dt.pre===k}">${l}</button>`).join("")}</div>
    <div class="qlxdtgrid" role="group" aria-label="Months">${ms.map(d=>`<button type="button" data-qlxdtm="${ymdIso(d)}" aria-pressed="${isM(d)}" aria-label="${d.toLocaleDateString("en-US",{month:"long",year:"numeric"})}">${ml(d)}</button>`).join("")}</div>
    ${custom?`<div class="qlxdtr"><label><span>From</span><input type="date" id="qlxDtFrom" value="${X.dt.from}"${X.dt.to?` max="${X.dt.to}"`:""}></label><label><span>To</span><input type="date" id="qlxDtTo" value="${X.dt.to}"${X.dt.from?` min="${X.dt.from}"`:""}></label></div>`
      :`<button type="button" class="qlxdtc" data-qlxdtc="1">Custom range</button>`}
    ${X.dt.from||X.dt.to?`<div class="qlxpopf"><button type="button" data-qlxclr="date">Clear</button></div>`:""}`; }
/* the tabs' rule ends where the filter row's last control ends (Sam, Dec 3: it ran on past Clear filters to the page's edge, or to the
   Action items box): .qlxtabs is as wide as the right edge of the furthest visible control in .qlxbar (the widest line when it wraps),
   never narrower than its own tabs. Measured, since the tabs sit outside the tab panel that holds the filter row */
function fitRule(){ const tabs=root.querySelector(".qlxtabs"); if(tabs) tabs.style.width=""; } /* full width since Dec 4 (Sam): the tabs head the whole workspace */
function fitRuleOld(){ const tabs=root.querySelector(".qlxtabs"), bar=root.querySelector(".qlxbar"); if(!tabs||!bar) return;
  tabs.style.width=""; const tl=tabs.getBoundingClientRect().left; let r=0;
  for(const el of bar.children){ if(!el.getClientRects().length) continue; const b=el.getBoundingClientRect(); if(b.width) r=Math.max(r,b.right); }
  const last=tabs.lastElementChild; if(!r||!last||!last.getClientRects().length) return;
  tabs.style.width=Math.ceil(Math.max(r,last.getBoundingClientRect().right)-tl)+"px"; }
function fitAttn(){ const m=q(".qlxmeta"), box=q("#qlxRec"), bar=root.querySelector(".qlxbar"); fitRule(); if(!m||!bar) return;
  /* only once it is the right-hand column: mid-resize the width can be wide before the xl rules apply */
  box.style.top="";
  if(!root.classList.contains("qlx-attn")||box.hidden||getComputedStyle(box).position!=="absolute"){ m.style.paddingTop=""; return; }
  /* centred top to bottom on the block beside it, from its own top (level with the title) to the filter row's bottom (Sam, Dec 3:
     with three rows it ended level with the tabs); it never starts above the title */
  const bt=box.getBoundingClientRect(), slack=bar.getBoundingClientRect().bottom-bt.top-bt.height;
  if(slack>1) box.style.top=(parseFloat(getComputedStyle(box).top)||0)+Math.round(slack/2)+"px";
  /* measured from the filter row (its bottom margin included), so the count row's own padding never feeds back in; padding, since a
     margin would merge with the filter row's */
  const need=Math.ceil(box.getBoundingClientRect().bottom+16-(bar.getBoundingClientRect().bottom+(parseFloat(getComputedStyle(bar).marginBottom)||0)));
  m.style.paddingTop=need>0?need+"px":""; }
addEventListener("load",()=>setTimeout(fitAttn,50));
addEventListener("resize",fitAttn);
if(window.ResizeObserver){ const ro_=new ResizeObserver(()=>fitAttn()); ro_.observe(q("#qlxRec")); ro_.observe(root.querySelector(".qlxbar")); }
if(window.MutationObserver){ new MutationObserver(()=>fitRule()).observe(root.querySelector(".qlxbar"),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:["hidden","class"]}); } /* a pill's label changing or Clear filters coming and going doesn't resize the row; one call per batch of changes */
if(document.fonts&&document.fonts.ready) document.fonts.ready.then(fitRule); /* refit when its rows or the filter row change height (fonts loading, wrapping) */
/* the project you're in: its name, specifier, address, and what's in it, over the Quotes and Orders tabs */
/* no address and no single specifier on a project (Sam, Dec 8, Leslie's written feedback): QOM has no jobsite address, only each
   quote's delivery address, which can be the contractor's shop (Dina, Dec 3), and by Waterworks' naming practice the jobsite is the
   project name; and a project's quotes can name more than one specifier, so Specifiers is a stat like Purchasers */
/* the project is the page (Sam, Dec 4): its name is the page title in place of "Quotes & orders", with no box, no "Project" label and one
   way back, to where it was opened from ("‹ Projects", or "‹ Quotes & orders" from a quote's or order's project name); it replaces
   "All projects" and "Show all quotes and orders". Purchasers is a count, the names its tooltip, so the stats stay one line.
   The top bar's Quotes & orders stays current. Clear filters no longer leaves the project */
function renderProjHead(){ root.classList.toggle("qlx-splitproj",!!(X.split&&X.tab==="projects"&&!X.proj)); const ph=q("#qlxProj"); ph.hidden=!X.proj; root.parentNode?.classList.toggle("qlx-inproj",!!X.proj); if(!X.proj){ ph.innerHTML=""; return; } const P=projOf(X.proj);
  const fromList=X.projFrom==="projects", buy=P.buyers.join(", ");
  /* a breadcrumb like the quote and order pages' (Sam, Dec 4): "Projects › Henry bar and club house" */
  ph.innerHTML=`<nav class="qcrumbs" aria-label="Breadcrumb"><ol><li><button type="button" class="qlxcrumb" data-qlx="${fromList?"projects":"noproj"}">${fromList?"Projects":X.pages?TABS[X.projFrom||"quotes"].name:"Quotes &amp; orders"}</button></li><li><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg><span aria-current="page">${esc(P.name)}</span></li></ol></nav>
    <h1 id="qlxProjT" tabindex="-1">${esc(P.name)}</h1>
    ${P.m3?`<p class="qlxph-meta">M3 project ${esc(P.m3)}</p>`:""}
    <dl class="qlxph-stats"><div><dt>Open quotes</dt><dd>${P.open.length}</dd></div><div><dt>Orders</dt><dd>${P.orders.length}</dd></div>
      ${P.specs.length?`<div><dt>${P.specs.length===1?"Specifier":"Specifiers"}</dt><dd>${P.specs.length===1?`<span title="${esc(P.specs[0].name)}">${esc(P.specs[0].firm)}</span>`:`<span class="qlxbuy" title="${esc(P.specs.map(v=>v.firm).join(", "))}" tabindex="0">${P.specs.length}<span class="sr">: ${esc(P.specs.map(v=>v.firm).join(", "))}</span></span>`}</dd></div>`:""}<div><dt>Purchasers</dt><dd><span class="qlxbuy" title="${esc(buy)}" tabindex="0">${P.buyers.length}<span class="sr">: ${esc(buy)}</span></span></dd></div>
      ${X.tot?`<div><dt>Open quotes total</dt><dd>${usd0(P.openTot)}</dd></div>`:""}<div><dt>Last activity</dt><dd>${actLabel(P.act)}</dd></div></dl>`; }
/* a search that matches a project's name offers the project (Leslie: "I'm going to know that it's Four Seasons Telluride") */
function renderProjHits(){ const h=q("#qlxProjHit"), t=X.q.toLowerCase().trim(), hits=t&&!V1&&!X.proj&&X.tab!=="projects"?projList().filter(P=>P.name.toLowerCase().includes(t)).slice(0,2):[];
  h.hidden=!hits.length; h.innerHTML=hits.map(P=>`<div class="qlxphit">${IC.folder}<span>Project <b>${hl(P.name,words())}</b> · ${P.open.length} open ${P.open.length===1?"quote":"quotes"}, ${P.orders.length} ${P.orders.length===1?"order":"orders"}, ${P.buyers.length} ${P.buyers.length===1?"purchaser":"purchasers"}</span><button type="button" class="qlxarchb" data-qlxproj="${esc(P.name)}">Open project</button></div>`).join(""); }
/* the Projects tab: one row per project, most recent activity first; a row opens the project */
/* the count row's number (Sam, Dec 4): "7 quotes" on one page, "1–50 of 83 quotes" on more; the range was the footer's "Showing 1–50 of 83" */
/* the count shows only when it adds something (Sam, Dec 4): a page range, or a message ("Show 10 lost", "found on Orders"). On one page
   with nothing to add it repeats the tab's badge, so it's read to screen readers only and the table moves up */
function setCount(main,len,extra){ const quiet=len<=X.size&&!extra; q("#qlxCount").innerHTML=quiet?`<span class="sr">${main}</span>`:main+extra; q(".qlxmeta").classList.toggle("quiet",quiet); }
const cntN=len=>{ const n=len.toLocaleString("en-US"); if(len<=X.size) return `<b>${n}</b>`; const a=(X.page-1)*X.size+1, z=Math.min(X.page*X.size,len), f=v=>v.toLocaleString("en-US"); return `<b>${a===z?f(a):`${f(a)}–${f(z)}`}</b> of <b>${n}</b>`; }; /* a last page of one row reads "51 of 51" */
function renderProjects(){ const P=projList(), pages=Math.max(1,Math.ceil(P.length/X.size)); X.page=Math.min(X.page,pages);
  const rows=P.slice((X.page-1)*X.size,X.page*X.size), ws=words(); shown=[];
  root.querySelectorAll("[data-qlxwho]").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.qlxwho===X.who)); b.textContent=ROLES[X.role][b.dataset.qlxwho]; });
  syncTabs(P.length); root.querySelector(".qlxseg").hidden=false; q("#qlxPanel").setAttribute("aria-labelledby","qlxTab-projects"); root.classList.remove("qlx-ords"); root.classList.add("qlx-projs");
  ["#qlxPipeW","#qlxRec","#qlxProjHit","#qlxAttBody"].forEach(sel=>{ q(sel).hidden=true; }); { const ae=root.querySelector(".qlxarchent"); if(ae) ae.hidden=true; } /* Needs attention and Lost and archived are about quotes: not on Projects (Dec 4) */ root.classList.remove("qlx-attn"); requestAnimationFrame(fitAttn); renderProjHead();
  renderSpecPill(); renderDatePill(); renderOtPill();
  root.querySelector("[data-qlx=clear]").hidden=!(X.q||X.specs.size);
  setCount(`${cntN(P.length)} ${P.length===1?"project":"projects"}`,P.length,"");
  q("#qlxHead").innerHTML=[["proj","Project"],["spec","Specifier"],["nq","Open quotes"],["no","Orders"],["buy","Purchasers"],["edited","Last activity"]].map(([k,l])=>`<th scope="col" class="c-${k}"><span class="th">${l}</span></th>`).join("");
  q("#qlxBody").innerHTML=rows.length?rows.map(R=>`<tr data-qlxprow="${esc(R.name)}" tabindex="0" aria-label="Open project ${esc(R.name)}">
    <td class="c-proj"><span class="p1 qlxpname">${IC.folder}<span>${hl(R.name,ws)}</span></span>${(a=>a?`<span class="p2 qlxinc" title="Delivery address: ${esc(a)}">Delivery address ${hl(a,ws)}</span>`:"")(ws.length?R.addrs.find(a=>ws.some(w=>a.toLowerCase().includes(w))):"")}</td>${''/* no address column (Sam, Dec 8): it was one quote's delivery address, not the jobsite; an address the search matches shows under the name, as on Quotes */}
    <td class="c-cust c-spec">${R.specs.length===1?`<span class="p1">${hl(R.specs[0].firm,ws)}</span><span class="p2">${esc(R.specs[0].name)}</span>`:R.specs.length?`<span class="p1">${R.specs.length} specifiers</span><span class="p2" title="${esc(R.specs.map(v=>v.firm).join(", "))}">${hl(R.specs.map(v=>v.firm).join(", "),ws)}</span>`:`<span class="p1 none">—</span>`}</td>
    <td class="c-nq">${R.open.length||`<span class="none">0</span>`}${R.quotes.length>R.open.length?`<span class="p2">+${R.quotes.length-R.open.length} lost or archived</span>`:""}</td>
    <td class="c-no">${R.orders.length||`<span class="none">0</span>`}</td>
    <td class="c-buy"><span class="p1">${R.buyers.length}</span><span class="p2" title="${esc(R.buyers.join(", "))}">${esc(R.buyers.slice(0,2).join(", "))}${R.buyers.length>2?` +${R.buyers.length-2}`:""}</span></td>
    <td class="c-edited">${actLabel(R.act)}</td></tr>`).join("")
    :`<tr><td colspan="6" class="qlxempty"><b>No projects match${X.q?` “${esc(X.q)}”`:""}.</b><span>${X.who!=="all"?`They may belong to someone else. <button type="button" data-qlx="everyone">Search everyone's projects</button>`:`Check the spelling, or search by an address, specifier or quote number.`}</span></td></tr>`;
  q(".qlxsize").hidden=P.length<=25;
  const nums=[], a=Math.max(1,Math.min(X.page-2,pages-4)); for(let i=a;i<=Math.min(pages,a+4);i++) nums.push(i);
  const arrow=(d,dis,l)=>`<button type="button" data-qlxpage="${X.page+d}" ${dis?"disabled":""} aria-label="${l} page" class="qlxstep"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d<0?"m15 18-6-6 6-6":"m9 18 6-6-6-6"}"/></svg><span>${l}</span></button>`;
  q("#qlxPager").innerHTML=pages<2?"":arrow(-1,X.page===1,"Previous")+nums.map(n=>`<button type="button" data-qlxpage="${n}"${n===X.page?' aria-current="page"':""} aria-label="Page ${n}">${n}</button>`).join("")+arrow(1,X.page===pages,"Next");
  root.classList.remove("qlx-busy","qlx-nodata"); renderTri(); }
function render(){ if(!X.on) return; syncBuilt(); if(!X.tot&&X.sort==="tot") [X.sort,X.dir]=X.tab==="orders"?["odate",-1]:["id",-1];
  if(X.tab==="projects"&&!X.proj){ renderProjects(); return; } if(X.tab==="projects"){ X.tab="quotes"; [X.sort,X.dir]=X.sortBy.quotes; }
  root.classList.remove("qlx-projs"); if(X.tab!=="quotes"||X.proj) X.archV=false; renderProjHead(); renderProjHits(); q("#qlxArch").hidden=!X.archV; root.classList.toggle("qlx-archv",X.archV); root.querySelector(".qlxseg").hidden=!!X.proj; /* a project shows everyone's quotes and orders */ q("#qlxPipeW").hidden=false;
  if(LD.mode!=="ok"){ const sg=lsig(); if(sg!==LD.sig&&!LD.busy&&!(LD.err&&sg===LD.errSig)){ LD.busy=true; LD.err=false; LD.want=sg; clearTimeout(LD.t);
    LD.t=setTimeout(()=>{ LD.busy=false; if(LD.mode==="error"&&!LD.retried){ LD.err=true; LD.errSig=LD.want; } else { LD.sig=LD.want; LD.err=false; } render(); },LD.mode==="error"?900:1300); } }
  const all=rowsX(), pages=Math.max(1,Math.ceil(all.length/X.size)); X.page=Math.min(X.page,pages);
  const rows=all.slice((X.page-1)*X.size,X.page*X.size), ws=words(); shown=rows;
  /* Resi. / Com. only when the view mixes both (Sam, Dec 4): a residential SC never sees a commercial quote, so the label said nothing
     on every row; on a commercial SC's Everyone it tells the other team's quotes from their own. Judged on everything the view lists
     (every page, and the Needs attention group), so it doesn't come and go between pages. The tooltip and Quick view keep the full type. */
  let mixT=new Set(all.map(x=>x.type)).size>1; const tyL=x=>mixT?` · ${x.type==="Commercial"?"Com.":"Resi."}`:"";
  root.querySelectorAll("[data-qlxwho]").forEach(b=>{ b.setAttribute("aria-pressed",String(b.dataset.qlxwho===X.who)); b.textContent=ROLES[X.role][b.dataset.qlxwho]; });
  /* pills: black once set, the label says what's set */
  const other=X.tab==="quotes"?"orders":"quotes", nOther=rowsFor(other).length;
  syncTabs(all.length);
  q("#qlxPanel").setAttribute("aria-labelledby","qlxTab-"+X.tab); root.classList.toggle("qlx-ords",X.tab==="orders");
  q("#qlxPipeW").hidden=X.tab!=="quotes";
  const np=X.tab==="quotes"?X.pipes.size:0;
  q("#qlxPipeW").classList.toggle("on",np>0); q("#qlxPipeL").textContent=np===0?"Pipeline status":np<=2?"Status: "+[...X.pipes].join(", "):`Status: ${np} selected`; pillX("#qlxPipeW","pipe",np>0);
  renderSpecPill(); renderDatePill(); renderOtPill();
  /* Lost is eight M3 statuses; ticking Lost shows its reasons, all ticked, to narrow it */
  const baseP=ALL().filter(x=>matchesBase(x)&&tabOk(x,X.tab)&&(X.archV?isHid(x):!x.arch));
  q("#qlxPipePop").innerHTML=PIPE.map(([n,s,c])=>`<label class="qlxopt"><input type="checkbox" data-qlxpipe="${n}"${X.pipes.has(n)?" checked":""}><span class="qlxpipe ${c}"><i aria-hidden="true"></i>${n}${s?` <small>${s}</small>`:n==="Lost"?` <small>8 reasons</small>`:""}</span><em>${baseP.filter(x=>x.pipe===n).length}</em></label>`
    +(n==="Lost"&&X.pipes.has("Lost")?`<div class="qlxsub" role="group" aria-label="Lost reasons">${LOST.map(l=>`<label class="qlxopt sub"><input type="checkbox" data-qlxlost="${l}"${X.lostX.has(l)?"":" checked"}><span>${lostShort(l)}</span><em>${baseP.filter(x=>x.lost===l).length}</em></label>`).join("")}</div>`:"")).join("")
    +(np?`<div class="qlxpopf"><button type="button" data-qlx="clearpipe">Clear</button></div>`:"");
  root.querySelector("[data-qlx=clear]").hidden=!(X.otypes.size||X.specs.size||X.dt.from||X.dt.to||np||X.arch||X.expd||X.val||X.type||X.q); /* the scope (Mine, the showroom or unit, everyone) is a view, not a filter, so it never shows Clear filters and Clear filters leaves it alone (Sam, Dec 3; it showed whenever the scope wasn't Mine, and reset it) */
  /* Needs your attention (Dec 1): hidden while you search, filter or look at a project, and on Orders, so results come straight up */
  const att_=attnList(); let recOn=X.tab==="quotes"&&!X.archV&&!X.proj&&!X.q&&!np&&!X.type&&!X.val&&!X.specs.size&&!X.dt.from&&!X.dt.to&&att_.length>0;
  /* dismissed (Sam, Dec 3: an × in place of the count and "Show all in the list"): the box stays away, remembered in the browser,
     until something new needs attention (the Action items filter that still listed them all was removed Dec 8) */
  const baseAtt=recOn, attK=({x,a})=>x.id+":"+a.l, attNew=att_.some(t=>!attnX.has(attK(t)));
  recOn=recOn&&attNew&&!TRI; /* the triage switch replaces the box with the title row's button */
  q("#qlxRec").hidden=!recOn; root.classList.toggle("qlx-attn",recOn); root.classList.toggle("qlx-sc",showSC()); requestAnimationFrame(fitAttn); if(recOn){ q("#qlxRecL").innerHTML=att_.slice(0,5).map(attnRow).join(""); }
  /* count */
  const allQ=X.tab==="quotes"?rowsFor("quotes",true):[], nArch=0, nExp=allQ.filter(isExp).length;
  const nInArch=X.archV?0:allQ.filter(x=>isHid(x)&&!vis(x)).length; /* lost or archived quotes that match the search and filters, for the link */
  const hideLink=(k,n,l)=>n?(X[k]?` · including ${n} ${l} · <button type="button" class="qlxarchb" data-qlxhide="${k}">Hide ${l}</button>`:` · <button type="button" class="qlxarchb" data-qlxhide="${k}">Show ${n} ${l}</button>`):"";
  const nHid=X.arch?0:nArch, nHidA=nInArch;
  const mq=X.q?` matching “${esc(X.q)}”`:"", nOO=all.filter(x=>x.oo).length, n=all.length.toLocaleString("en-US");
  setCount((X.archV||X.tab==="quotes"?`${cntN(all.length)} ${all.length===1?"quote":"quotes"}`
    :`${cntN(all.length)} ${all.length===1?"order":"orders"}`) /* concise (Sam, Dec 4): "7 quotes", not "7 quotes not converted yet" or "· 11 from quotes · 6 with no quote"; the search and tab already say the rest */
    ,all.length,hideLink("arch",nArch,"lost")+(X.found?` · <span class="qlxfound">${X.found}</span>`:""));
  { const ae=root.querySelector(".qlxarchent"); ae.hidden=X.archV||X.tab!=="quotes"||!nInArch; ae.querySelector("em").textContent=nInArch; ae.setAttribute("aria-label",`Lost and archived: ${nInArch} ${nInArch===1?"quote":"quotes"}`); }
  /* head */
  const COLS_=COLS();
  /* only the columns worth sorting sort (Sam, Nov 25): names and descriptions were left to search. Reversed Dec 1 (Leslie Petty):
     SCs sort by project, description and specifier too, so those headers sort A to Z (see SORTS). Sales consultant still doesn't */
  renderSort();
  /* second sorts in a header (Dec 3, Leslie Petty asked to sort by expiration date and customer): neither has a column, so the column
     whose second line shows it carries it as a second sort button, "Quote / Expires" and "Specifier / Customer". They were in the Sort
     menu until it went on Dec 1 */
  const SUBS={}, ks=sortsFor(X.tab); /* Customer has its own column since Dec 4 (Annie), so no second sorts are left */
  const sbtn=(k,l)=>`<button type="button" data-qlxsort="${k}"${X.sort===k?' class="qlxson"':""} title="${X.sort===k&&!REV[k]?"Sorted":"Sort"} by ${SORTLBL[k].toLowerCase()}, ${SORTSAY[k][sortNext(k)>0?0:1]}">${l}${REV[k]?`<span class="si${X.sort===k?" on":""}${(X.sort===k?X.dir:FIRST[k])<0?" dn":""}">${IC.up}</span>`:""}</button>`;
  /* arrows only where a click can reverse (Sam, Dec 3): Total, Last edited, Order date, Paid, Unshipped. One-way headings have no
     arrow; they still sort on a click, and the sorted one is bronze */
  q("#qlxHead").innerHTML=COLS_.map(([k,l])=>{ const sub=SUBS[k]&&ks.includes(SUBS[k][0])?SUBS[k]:null, on=X.sort===k?k:sub&&X.sort===sub[0]?sub[0]:"";
    return `<th scope="col" class="c-${k}${sub?" two":""}"${on?` aria-sort="${X.dir>0?"ascending":"descending"}"`:""}>${ks.includes(k)?sbtn(k,l):`<span class="th">${l}</span>`}${sub?`<span class="thsep" aria-hidden="true">/</span>${sbtn(sub[0],sub[1])}`:""}</th>`; }).join("");
  /* body */
  const idCell=x=>`<span class="qlxid">${lockX(x)?`<span class="qlxlock" title="${LOCKT}">${IC.lock}${hl(x.id,ws)}</span>`:`<a href="#" data-qlxopen="${x.id}">${hl(x.id,ws)}</a>`}<button type="button" class="qlxcp" data-qlxcopy="${x.id}" aria-label="Copy quote number ${x.id}" title="Copy">${IC.copy}</button></span>`;
  const qvb=x=>`<button type="button" class="qlxqvb" data-qlxqv="${K(x)}" aria-label="Quick view of ${x.oo?"order "+x.ord:"quote "+x.id}" title="Quick view">${IC.eye}<span>Quick view</span></button>`;
  const projCell=x=>X.proj?"":`<td class="c-proj">${x.proj?(X.proj||V1?`<span class="p1" title="${esc(x.proj)}">${hl(x.proj,ws)}</span>`:`<button type="button" class="p1 qlxplink" data-qlxproj="${esc(x.proj)}" title="Everything for ${esc(x.proj)}">${hl(x.proj,ws)}</button>`):`<span class="p1 none" title="No project name">—</span>`}</td>`;
  const addrCell=x=>addrTd(rowAddr(x),ws);
  /* Specifier on top, the sold-to customer beneath (Annie, Dec 1: customer and payer are always the same; the specifier is what differs) */
  /* copy buttons on the customer and the description (Sam, Dec 3; production had them, for pasting into M3 or an email) */
  const cpB=(v,what)=>v?`<button type="button" class="qlxcp" data-qlxcopy="${esc(v)}" aria-label="Copy ${what} ${esc(v)}" title="Copy">${IC.copy}</button>`:"";
  /* two columns since Dec 4 (Annie): the specifier firm with its contact beneath, then the sold-to customer */
  const custCell=x=>{ const sp=specOf(x);
    return `<td class="c-spec">${sp.firm?`<span class="p1" title="${esc(sp.firm)}${sp.name?" · "+esc(sp.name):""}">${hl(sp.firm,ws)}</span>${sp.name?`<span class="p2" title="${esc(sp.name)}">${hl(sp.name,ws)}</span>`:""}`:`<span class="p1 none" title="No specifier">—</span>`}</td>`
      +`<td class="c-cust">${x.cust?`<span class="p1 qlxid qlxcpw"><span class="qlxcpt" title="Sold to: ${esc(title(x.cust))}">${hl(title(x.cust),ws)}</span>${cpB(title(x.cust),"customer")}</span>`:`<span class="p1 none">—</span>`}</td>`; };
  /* a search word found in the delivery address, which has no column since Dec 4: say so under the description, as a line match does */
  const adLine=x=>{ const a=String(rowAddr(x)||""), al=a.toLowerCase(); return ws.length&&ws.some(w=>al.includes(w))?`<span class="p2 qlxinc" title="Delivery address: ${esc(a)}">Delivery address ${hl(a,ws)}</span>`:""; };
  /* the quote number an order was searched by (Sam, Dec 9; an SC's written feedback asked for the quote number on the Orders tab, whose Quote
     column went on Dec 3): when a word of the search is in a converted order's quote number, or a quoted-outside-QOM order's old number, the
     row says which it matched, highlighted, as the address and product match lines do; nothing shows otherwise */
  const qnLine=x=>{ if(!x.ord||!ws.length) return ""; const n=x.oo?(x.oq||""):x.id; if(!n||!ws.some(w=>String(n).toLowerCase().includes(w))) return "";
    return `<span class="p2 qlxinc" title="${x.oo?`Quoted outside QOM: quote ${esc(n)}`:`From quote ${esc(n)}`}">${x.oo?"Quoted outside QOM, quote ":"From quote "}${hl(String(n),ws)}</span>`; };
  /* Your last edit: when you last edited it, or, if you never have, its last edit in grey with who made it. If someone edited it after
     you, that shows beneath ("Since: Jordan Lee, Nov 23"), unless the expiry note needs the space (it's in the tooltip then) */
  const edLbl=(d,t)=>d==="11/24/2026"?"Today, "+t:d==="11/23/2026"?"Yesterday, "+t:fmtS(d);
  const edCell=(x,note)=>{ const m=myEdOf(x), by=lastByOf(x), e=x.edited; if(!e) return `<span class="p1 none">—</span>`+(note||"");
    const after=by!==QL.ME&&(!m||tKey(e,x.editedT)>tKey(m.d,m.t)), who=by.replace(/ \(CSS\)$/," (CSS)");
    const tip=(m?`You last edited it ${fmt(m.d)}${m.t?" at "+m.t:""}.`:"You haven't edited it.")+(after?` ${who} edited it ${fmt(e)} at ${x.editedT}.`:"");
    if(!m) return `<span class="p1 qlxnotme" title="${esc(tip)}">${edLbl(e,x.editedT)}</span>`+(note||`<span class="p2" title="${esc(tip)}">by ${esc(who)}</span>`);
    return `<span class="p1" title="${esc(tip)}">${edLbl(m.d,m.t)}</span>`+(note||(after?`<span class="p2 qlxsince" title="${esc(tip)}">Since: ${esc(who)}, ${fmtS(e)}</span>`:"")); };
  /* a paid quote with no order yet (Sam, Dec 9): the Order cell says so in the state's colour, with "waiting since" (QOM's prepayment
     timestamp is "in this state since", not paid-at), and the quote number beneath, since the Orders tab has no Quote column */
  const pendCell=(x,p)=>{ const held=p.st==="held"; return `<span class="p1 qlxpend ${held?"bad":"info"}" title="${held?`Paid ${fmt(p.date)}. M3 didn’t create the order (${HELD_WHY}). The quote is read-only until your CSS releases the order in M3.`:`Paid ${fmt(p.date)} at ${p.time}. M3 is creating the order; its number shows here when it's ready. The quote is read-only.`}">${IC.cash}${held?"Paid, order not created":"Paid, creating the order"}</span><span class="p2" title="Quote ${x.id} · ${esc(x.type)} · ${subOf(x)}">${held?"Waiting since":"Since"} ${fmtS(p.date)} · <a href="#" class="qlxqlink" data-qlxopen="${x.id}">${hl(x.id,ws)}</a>${tyL(x)}</span>`; };
  const orderRow=x=>{ const tot=rowTotal(x), paid=rowPaid(x), sh=rowShip(x), bal=Math.round(tot)-paid, pp=isPend(x)?payOf(x):null;
    return `<tr data-qlxrow="${K(x)}" data-qlxgo="${pp?x.id:"o"+x.ord}" class="${x.oo?"oo":""}${pp?" qlxpendr":""}">
    <td class="c-ord">${pp?pendCell(x,pp):`<span class="qlxid">${lockX(x)?`<span class="qlxlock" title="${LOCKT}">${IC.lock}${hl(x.ord,ws)}</span>`:`<a href="#" data-qlxopen="o${x.ord}">${hl(x.ord,ws)}</a>`}<button type="button" class="qlxcp" data-qlxcopy="${x.ord}" aria-label="Copy order number ${x.ord}" title="Copy">${IC.copy}</button></span><span class="p2" title="Ordered ${fmt(x.odate)} · ${esc(x.type)} · ${otypeOf(x)}">${fmtS(x.odate)}${tyL(x)}${otypeOf(x)!=="Sales order"?` · <span class="qlxotype">${otypeOf(x)}</span>`:""}${x.elem?` · <span class="qlxotype">${x.elem}</span>`:""}</span>`}</td>
    ${projCell(x)}<td class="c-desc">${x.desc?`<span class="p1 qlxid qlxcpw"><span class="qlxcpt" title="${esc(x.desc)}">${hl(x.desc,ws)}</span>${cpB(x.desc,"description")}</span>`:`<span class="p1 none">—</span>`}${incLine(x,ws)||adLine(x)||qnLine(x)}</td>${''/* Description on Orders too (Sam, Dec 3; production's Orders list has it) */}${custCell(x)}
    ${X.tot?`<td class="c-tot">${tot?usd0(tot):`<span class="none">$0</span>`}</td>`:""}
    <td class="c-tot c-paid">${pp?`${usd0(paid)}<span class="p2">Deposit</span>`:!X.tot?(x.nc?`<span class="none">$0</span><span class="p2">No charge</span>`:usd0(paid)):x.nc?`<span class="none">$0</span><span class="p2">No charge</span>`:`${usd0(paid)}<span class="p2">${bal>0?`${usd0(bal)} due`:`<span class="qlxdone">${DONE}Paid in full</span>`}</span>`}</td>
    <td class="c-tot c-ship${showSC()?"":" c-qv"}">${pp?`<span class="none" title="No order yet">—</span>`:sh?usd0(sh)+shipNote(x):`<span class="qlxdone">${DONE}Shipped</span>`}${showSC()?"":qvb(x)}</td>
    ${showSC()?`<td class="c-sc c-qv">${x.sc?hl(x.sc,ws):`<span class="none">—</span>`}${qvb(x)}</td>`:""}</tr>`; };
  /* Expires as its own last column (Sam, Dec 4): the expiry date, with "In 5 days" or "Today" (amber, within 14 days) or "Expired"
     (red) beneath; dates as the rest of the table writes them ("Nov 29", "Apr 2028"; full date in the tooltip). It sat beside the quote date from Dec 1 ("Oct 10 · Resi. · Expired"), with a "Quote / Expires" second
     sort, which mixed which quote it is with the state it's in. A paid, converted or archived quote doesn't expire: "—". In the Needs
     attention group the reason line already says it, so the cell shows the date alone */
  const expCell=(x,dd,soon,gone)=>{ if(!x.exp||x.oo) return `<span class="p1 none">—</span>`;
    if(x.arch||payOf(x)||x.ord) return `<span class="p1 none" title="${x.arch?"Archived: it doesn't expire":x.ord?"Converted to an order":"Paid: the client accepted, so it doesn't expire"}">—</span>`;
    const tip=`${gone?"Expired":"Expires"} ${fmt(x.exp)}`;
    return `<span class="p1" title="${tip}">${fmtS(x.exp)}</span>${soon?`<span class="p2 qlxexpn soon" title="${tip}">${dd===0?"Today":`In ${dd} ${dd===1?"day":"days"}`}</span>`:gone?`<span class="p2 qlxexpn gone" title="${tip}">Expired</span>`:""}`; };
  const qRow=(x,att)=>{ const dd=x.exp&&!x.arch&&!payOf(x)?daysTo(x.exp):NaN, xr=att&&/^exp/.test(att.k), soon=!xr&&dd>=0&&dd<=14, gone=!xr&&dd<0, ad=rowAddr(x), tot=rowTotal(x);
    return `<tr data-qlxrow="${K(x)}"${att?" data-qlxtri":""} class="${att?`qlxattr-row qlxs-${att.s} `:""}${x.built?"built":""}${x.oo?" oo":""}${x.arch?" arch":""}">
    <td class="c-id">${idCell(x)}<span class="p2" title="${x.oo?"Ordered":"Quoted"} ${fmt(x.date)} · ${esc(x.type)} · ${subOf(x)}">${fmtS(x.date)}${tyL(x)}${subOf(x)==="Export"?" · Export":""}${x.otype==="Samples"||x.otype==="Warranty replacement"?" · "+otypeOf(x):""}</span></td>
    ${projCell(x)}
    <td class="c-desc">${x.desc?`<span class="p1 qlxid qlxcpw"><span class="qlxcpt" title="${esc(x.desc)}">${hl(x.desc,ws)}</span>${cpB(x.desc,"description")}</span>`:`<span class="p1 none">—</span>`}${incLine(x,ws)||adLine(x)}</td>
    ${custCell(x)}
    <td class="c-pipe">${pipeCell(x,att)}</td>
    ${X.tot?`<td class="c-tot">${tot?usd0(tot):`<span class="none">$0</span>`}</td>`:""}
    ${showSC()?`<td class="c-sc">${x.sc?hl(x.sc,ws):`<span class="none">—</span>`}</td>`:""}
    <td class="c-exp">${expCell(x,dd,soon,gone)}</td>
    <td class="c-edited c-mine c-qv">${edCell(x,"")}${qvb(x)}</td></tr>`; };
  const oName=TABS[other].name.toLowerCase(), tName=TABS[X.tab].name.toLowerCase();
  /* Needs your attention moves its quotes out of the list (Sam, Dec 4, iteration B): the rows shown in the group above aren't repeated
     below it; folded, they're back in their place */
  const attG=(()=>{ const L=MODE==="top"&&baseAtt&&X.who==="me"&&X.page===1&&!LD.err&&!(LD.busy&&!LD.prev)?att_:[]; if(!L.length) return {L,folded:false,shown:[]};
    const keys=L.map(attK), folded=!!attFold&&keys.every(k=>attFold.includes(k)); if(attFold&&!folded){ attFold=null; try{ localStorage.removeItem("qom-v5-attnfold"); }catch(e){} }
    return {L,folded,shown:folded?[]:L.slice(0,attMore?L.length:3)}; })();
  if(!mixT&&attG.shown.length) mixT=new Set([...all,...attG.shown.map(o=>o.x)].map(x=>x.type)).size>1;
  const movedK=new Set(attG.shown.map(o=>K(o.x))), rowsB=rows.filter(x=>!movedK.has(K(x)));
  q("#qlxBody").innerHTML=rows.length?rowsB.map((x,i_)=>(X.tab==="orders"?orderRow(x):qRow(x))).join("")
    /* empty: point to the other tab when the search finds something there */
    :`<tr><td colspan="${COLS_.length}" class="qlxempty"><b>No ${tName} match${X.q?` “${esc(X.q)}”`:""}.</b><span>${X.tab==="quotes"&&nHid?`${nHid} lost ${nHid===1?"quote matches":"quotes match"}. <button type="button" data-qlx="showhidden">Show ${nHid===1?"it":"them"}</button>`:X.tab==="quotes"&&nHidA?`${nHidA} lost or archived ${nHidA===1?"quote matches":"quotes match"}. <button type="button" data-qlx="archv">Open Lost and archived</button>`:X.archV?`Nothing lost or archived matches. <button type="button" data-qlx="archx">Back to Quotes &amp; orders</button>`:nOther?`${nOther.toLocaleString("en-US")} ${nOther===1?TABS[other].one:oName} ${nOther===1?"matches":"match"}. <button type="button" data-qlxtab="${other}">Show ${oName}</button>`
      :X.who!=="all"?`They may belong to someone else. <button type="button" data-qlx="everyone">Search ${ROLES[X.role].allSay} ${tName}</button>`:`Check the number or spelling, or <button type="button" data-qlx="clear">clear filters</button>.`}</span></td></tr>`;
  /* foot */
  q(".qlxsize").hidden=all.length<=25; /* Rows per page only matters once there's more than the smallest page (Nov 25 audit) */
  /* up to 5 page numbers, a window that keeps the current page in the middle where it can */
  const nums=[], a=Math.max(1,Math.min(X.page-2,pages-4)); for(let i=a;i<=Math.min(pages,a+4);i++) nums.push(i);
  const arrow=(d,dis,l)=>`<button type="button" data-qlxpage="${X.page+d}" ${dis?"disabled":""} aria-label="${l} page" class="qlxstep"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d<0?"m15 18-6-6 6-6":"m9 18 6-6-6-6"}"/></svg><span>${l}</span></button>`;
  q("#qlxPager").innerHTML=pages<2?"":arrow(-1,X.page===1,"Previous")+nums.map(n=>`<button type="button" data-qlxpage="${n}"${n===X.page?' aria-current="page"':""} aria-label="Page ${n}">${n}</button>`).join("")+arrow(1,X.page===pages,"Next");
  /* Needs your attention at the top of the list (Sam, Dec 4): your quotes with a triage reason, as a group above the table's rows, in
     the table's own columns, with the reason under the pipeline status. Shown on Quotes, on Mine, page 1, with no search or filter
     (when the box used to show); hidden at 0. Since iteration B (Sam, Dec 4) the quotes shown here move out of the rows below; the count and paging stay the list's own, so the
     count, paging and Quick view's stepping are the list's own. Three rows, then "Show n more". Folding is remembered and stays
     folded until a quote has a reason it didn't have then. Folded, the heading is just the chevron, "Needs attention" and the
     count; it no longer names the reasons after it (Sam, Dec 4). A row opens Quick view in triage mode (the reason, what to do, ↑ ↓
     through the group) */
  { const ab=q("#qlxAttBody"), {L,folded}=attG;
    ab.hidden=!L.length; ab.innerHTML="";
    if(L.length){ const red=L.filter(o=>o.a.s==="red").length, nc=COLS_.length, cap=attMore?L.length:3;
      ab.innerHTML=`<tr class="qlxgh"><th colspan="${nc}" scope="colgroup"><button type="button" class="qlxghb" data-qlxattfold aria-expanded="${!folded}">${IC.chev}<span>Needs attention</span><em${red?' class="red"':""}>${L.length}</em></button></th></tr>`
        +(folded?"":L.slice(0,cap).map(o=>qRow(o.x,o.a)).join("")
          +(L.length>3?`<tr class="qlxgmore"><td colspan="${nc}"><button type="button" class="qlxarchb" data-qlxattmore>${attMore?"Show fewer":`Show ${L.length-3} more`}</button></td></tr>`:""))
        +`<tr class="qlxgh all"><th colspan="${nc}" scope="colgroup"><span>${folded?"All your quotes":"Other quotes"}</span></th></tr>`; } }
  /* loading and error, drawn over what render just built */
  const body=q("#qlxBody"), tbl=body.closest("table"), what=X.tab==="quotes"?"quotes":"orders";
  root.classList.toggle("qlx-busy",LD.busy&&!!LD.prev); root.classList.toggle("qlx-nodata",LD.err||(LD.busy&&!LD.prev)); /* no counts on the chips until there's data */ tbl?.setAttribute("aria-busy",String(LD.busy));
  if(LD.err){ body.innerHTML=`<tr><td colspan="${COLS_.length}" class="qlxempty qlxerr"><span class="qlxerri">${IC.alert}</span><b>Your ${what} didn't load</b><span>QOM didn't answer. Your search and filters are kept. <button type="button" data-qlx="retry">Try again</button></span></td></tr>`;
    q(".qlxmeta").classList.remove("quiet"); q("#qlxCount").innerHTML=`<span class="qlxerrc">Couldn't load ${what}</span>`; q("#qlxPager").innerHTML=""; Object.keys(TABS).forEach(k=>{ q("#qlxTabN-"+k).textContent="–"; }); LD.prev=null; }
  else if(LD.busy){ if(LD.prev) body.innerHTML=LD.prev;
    else body.innerHTML=Array.from({length:8},(_,i)=>`<tr class="qlxsk" aria-hidden="true">${COLS_.map((c,j)=>`<td><span class="sk" style="width:${[70,85,60,75,55,50,65,60][(i+j)%8]}%"></span>${j<2?`<span class="sk sm" style="width:${[45,60,40][(i+j)%3]}%"></span>`:""}</td>`).join("")}</tr>`).join("");
    q(".qlxmeta").classList.remove("quiet"); q("#qlxCount").innerHTML=`<span class="qlxload">${LD.prev?"Searching…":`Loading ${what}…`}</span>`; if(!LD.prev){ q("#qlxPager").innerHTML=""; Object.keys(TABS).forEach(k=>{ q("#qlxTabN-"+k).textContent="–"; }); } }
  else LD.prev=body.innerHTML;
  renderTri();
}

/* ---------- Needs attention as triage (Sam, Dec 4) ----------
   The box competed with the list and narrowed the search, tabs and filters; its × hid it until reload with no way back. Instead a
   button in the title row says how many of your own quotes need you ("Needs your attention · 3", a red dot if any is red, amber
   otherwise) and opens Quick view on the most urgent. Quick view then steps only through those quotes (↑ ↓ and its own buttons),
   with a strip on top: where you are, the reason with its date in its status colour, and the next step. When a change clears the
   reason (a new Est. conversion date, Lost), the strip says Done and moves on. On every tab and scope: it's about your quotes.
   Hidden at 0; with List data Error it says it couldn't check; while the list first loads it keeps its space */
function renderTri(){ const on=MODE==="button"&&X.on, err=on&&LD.err, L=on&&!err?attnList():[], n=L.length;
  triW.hidden=!on||(!err&&!n&&!T.on); triW.classList.toggle("loading",on&&LD.busy&&!LD.prev&&!err);
  triBtn.hidden=err; triW.querySelector(".qlxtri-err").hidden=!err; if(!on||err) return;
  const red=L.some(o=>o.a.s==="red"); triW.querySelector(".qlxtrid").className="qlxtrid "+(n?red?"red":"amber":"none");
  triW.querySelector(".qlxtrin").textContent=n; triBtn.setAttribute("aria-label",`Needs your attention: ${n} of your quotes${red?`, ${L.filter(o=>o.a.s==="red").length} urgent`:""}`);
  triBtn.title=n?`Most urgent first: ${L.slice(0,3).map(o=>o.a.l).join("; ")}${n>3?"…":""}`:"Nothing else needs your attention"; }
triBtn.addEventListener("click",()=>{ const L=attnList(); if(!L.length) return; T.idx=0; T.done=false; T.empty=false; qvOpen(K(L[0].x),triBtn,true); triSay(); });
/* a polite live region that stays in the panel across renders, so moving on is heard */
const triLive=document.createElement("p"); triLive.className="sr"; triLive.setAttribute("aria-live","polite");
const triPos=(i,n)=>n===1?"1 quote needs your attention":`${i+1} of ${n} need your attention`;
function triSay(msg){ setTimeout(()=>{ if(!msg){ const L=attnList(), i=L.findIndex(o=>K(o.x)===X.qv); if(i<0) return; const a=L[i].a; msg=`${triPos(i,L.length)}. ${a.l}. ${a.w} ${a.a}`; } triLive.textContent=msg; },80); }
/* the flyout's alert (Sam, Dec 4): the one place that explains the issue. Status in its colour, then the recommended action, then
   the supporting context in charcoal; a tint of the severity sets it apart from the facts below */
const qvAlert=(a,pos,extra)=>`<div class="qvtri qvalert ${a.s}" role="group" aria-label="${esc(a.l)}">${pos?`<p class="qvtri-n">${pos}</p>`:""}<p class="qvalert-s">${a.ic}<b>${a.l}</b></p><p class="qvalert-a">${a.a}</p><p class="qvalert-c">${a.w}${a.n?` ${a.n}`:""}</p>${extra||""}</div>`;
function triStrip(x){ const P=q("#qlxQvP"), L=attnList(), i=L.findIndex(o=>K(o.x)===K(x)); if(i>=0){ T.idx=i; T.empty=false; }
  const html=T.done?`<div class="qvtri done"><p class="qvtri-n">${DONE}<b>Done</b></p><p class="qvtri-a">${L.length?`${L.length} more ${L.length===1?"needs":"need"} your attention. Moving to the next…`:"That was the last one."}</p></div>`
    :i<0?`<div class="qvtri done"><p class="qvtri-n">${DONE}<b>Nothing else needs your attention</b></p></div>`
    :qvAlert(L[i].a,triPos(i,L.length)); /* no "Show them in the list" since Dec 8 (Sam): it ticked the Action items filter, which is gone */
  P.querySelector(".qvhead").insertAdjacentHTML("afterend",html); P.append(triLive);
  /* ↑ ↓ and the panel's own step buttons move through these quotes only */
  const [pv,nx]=P.querySelectorAll("[data-qvgo]"); const at=i>=0?i:T.idx-0.5;
  if(pv){ pv.disabled=at<=0||!L.length; pv.setAttribute("aria-label","Previous quote that needs your attention"); pv.title="Previous that needs your attention (↑)"; }
  if(nx){ nx.disabled=at>=L.length-1; nx.setAttribute("aria-label","Next quote that needs your attention"); nx.title="Next that needs your attention (↓)"; } }
function triGo(d){ const L=attnList(); if(!L.length) return; const i=L.findIndex(o=>K(o.x)===X.qv), t=i>=0?i+d:(d>0?T.idx:T.idx-1);
  if(t<0||t>=L.length) return; clearTimeout(T.timer); T.done=false; T.idx=t; X.qv=K(L[t].x); qvRender(); triSay(); }
/* after a change in Quick view (Est. conversion, pipeline status, Lost, Archive): if the reason cleared, say Done, then move on */
function triAfter(x){ const L=attnList(), i=L.findIndex(o=>K(o.x)===K(x)); X.qv=K(x);
  if(i>=0){ T.idx=i; qvRender(); return; }
  T.done=true; qvRender(); renderTri(); triSay(L.length?`Done. ${L.length} more ${L.length===1?"needs":"need"} your attention.`:"Done. Nothing else needs your attention.");
  clearTimeout(T.timer); T.timer=setTimeout(()=>{ T.done=false; if(qv.hidden||!T.on) return; const L2=attnList();
    if(L2.some(o=>K(o.x)===K(x))){ qvRender(); return; } /* undone meanwhile */
    if(!L2.length){ T.empty=true; qvRender(); return; }
    T.idx=Math.min(T.idx,L2.length-1); X.qv=K(L2[T.idx].x); qvRender(); triSay(); },1400); }

/* ---------- Quick view: what's on the quote, without opening it ---------- */
function qvRender(){ const x=ALL().find(r=>K(r)===X.qv); if(!x) return; if(x.oo) return qvOrder(x); const i=shown.findIndex(r=>K(r)===X.qv), rooms=rowRooms(x), tot=rowTotal(x), nl=rooms.reduce((a,r)=>a+r.lines.length,0), ad=rowAddr(x), cv=rowConv(x), d=PIPE[RANK[x.pipe]];
  const fact=(l,v)=>`<div><dt>${l}</dt><dd>${v}</dd></div>`;
  q("#qlxQvP").innerHTML=`<div class="qvhead">
      <div class="qvnav"><button type="button" data-qvgo="-1"${i<=0?" disabled":""} aria-label="Previous quote" title="Previous quote (↑)">${IC.prev}</button><button type="button" data-qvgo="1"${i<0||i>=shown.length-1?" disabled":""} aria-label="Next quote" title="Next quote (↓)">${IC.next}</button></div>
      <span class="qvid">${isPend(x)?"Paid quote":"Quote"} ${x.id} · ${esc(x.type)} · ${subOf(x)}</span>${''/* Copy sits by the number, as in the table, so the foot has room for Archive and Duplicate (Dec 1) */}<button type="button" class="qvcp" data-qlxcopy="${x.id}" aria-label="Copy quote number ${x.id}" title="Copy quote #">${IC.copy}</button>
      <button type="button" class="qvx" data-qvclose aria-label="Close quick view">${IC.x}</button></div>
    <div class="qvbody">
      <h2 id="qlxQvT" tabindex="-1">${esc(rowName(x))}</h2>
      ${x.proj&&!X.proj&&!V1?(P_=>`<button type="button" class="qvproj" data-qlxproj="${esc(x.proj)}">${IC.folder}Project: ${P_.open.length} open ${P_.open.length===1?"quote":"quotes"}, ${P_.orders.length} ${P_.orders.length===1?"order":"orders"}</button>`)(projOf(x.proj)):""}
      ${ad?`<p class="qvaddr">${esc(ad)}</p>`:`<p class="qvaddr none">No delivery address yet</p>`}
      ${''/* the subtotal is the first fact (Sam, Dec 4): it was a large serif figure under the address, a second headline beside the name;
         Annie (Dec 1) needed to find it, so it stays first, beside Order, with a converted order's Paid, Balance due and Unshipped */}
      <dl class="qvfacts">
        ${fact("Subtotal",money(tot)+"<small>Before freight and tax</small>")}
        ${fact("Order",x.ord?esc(x.ord)+(x.m3?`<small>Project ${esc(x.m3)}</small>`:""):payOf(x)?(p=>p.st==="held"?`Not created<span class="qvos"> · ${HELD_WHY[0].toUpperCase()+HELD_WHY.slice(1)}</span><small class="paidq held">${IC.cash}Waiting since ${fmtS(p.date)}</small>`:`Being created<small class="paidq">${IC.cash}Paid ${fmtS(p.date)}, ${p.time}. M3 is creating the order.</small>`)(payOf(x)):isSent(x)?`Not converted<small class="sentq">${IC.send}Sent ${fmtS(x.sent.date)} with a payment link. Deposit ${usd0(rowTotal(x)*x.sent.depR)} not paid yet.</small>`:"Not converted")}
      ${isPend(x)?fact("Paid",usd0(rowPaid(x))+"<small>Deposit</small>"):""}${ordFacts(x,fact)}${x.ord?fact("From quote",`<a href="#" class="qvqlink" data-qlxopen="${x.id}">${x.id}</a><small>Quoted ${fmtS(x.date)}</small>`):""}${''/* an order's quote lives here, not on the row (Sam, Dec 3): SCs find orders by project or specifier, not quote number */}
        ${(sp=>fact("Specifier",sp.firm?esc(sp.firm)+(sp.name?`<small>${esc(sp.name)}</small>`:""):"—"))(specOf(x))}
        ${fact("Sold to",esc(title(x.cust)))}${payDiff(x)?fact("Payer",esc(payDiff(x))+"<small>Not the sold-to</small>"):""}
        ${fact("Sales consultant",esc(x.sc))}
        ${fact("Quoted",fmt(x.date)+(x.from?`<small>Duplicated from ${esc(x.from)}</small>`:""))}
        ${canEd(x)?edFacts(x,cv):""}${canEd(x)?"":fact("Pipeline status",`<span class="qlxpipe ${d[2]}"><i aria-hidden="true"></i>${x.lost?esc(x.lost):x.pipe}${d[1]?` <small>${d[1]}</small>`:""}</span>`)}
        ${canEd(x)?"":fact("Est. conversion",cv?fmt(cv)+(isStale(x)?`<small class="stale">${IC.clock}Date passed. Update it or the status.</small>`:isSoon(x)?`<small>${IC.cal}In ${daysTo(cv)} ${daysTo(cv)===1?"day":"days"}</small>`:""):"—")}
        ${x.arch?fact("Archived",`${fmt(x.arch.date)}<small>${x.arch.reason===(x.lost||x.pipe)||x.arch.reason==="Duplicate Quote"?"":esc(x.arch.reason)+". "}Opens read-only.</small>`):fact("Expires",fmt(x.exp)+(isExp(x)?`<small class="gone">Expired</small>`:""))+fact("Last edited",x.edited?fmt(x.edited)+", "+x.editedT+`<small>by ${lastByOf(x)===QL.ME?"you":esc(lastByOf(x))}</small>`:"—")+(lastByOf(x)!==QL.ME?fact("Your last edit",(m_=>m_?fmt(m_.d)+(m_.t?", "+m_.t:""):"You haven't edited it")(myEdOf(x))):"")}
      </dl>
      <h3>${nl?`${nl} ${nl===1?"line":"lines"} in ${rooms.length} ${rooms.length===1?"room":"rooms"}`:"No products yet"}</h3>
      ${(st_=>{ let k=0; return rooms.map(r=>`<div class="qvroom"><div class="qvrn">${esc(r.name)}</div>${r.lines.map(l=>`<div class="qvline"><span class="qvq">${l.qty}</span><span class="qvn">${esc(l.name)}<small>${esc(l.sku)}${lsTag(st_[k++])}</small></span><span class="qvp">${money(l.qty*l.unit)}</span></div>`).join("")||`<div class="qvline none">No lines</div>`}</div>`).join(""); })(lineStats(x))}
    </div>
    ${''/* Dec 1: Archive (or Unarchive) on the left, away from the main actions; Duplicate beside Open quote, the one filled button */}
    <div class="qvfoot">${x.arch?`<button type="button" class="btn ghost" data-qvunarch="${x.id}">${ADI.arch}Unarchive</button>`:canArch(x)?`<button type="button" class="btn ghost" data-qvarch="${x.id}">${ADI.arch}Archive</button>`:""}<span class="qvsp"></span>
      ${V1?"":`<button type="button" class="btn ghost" data-qvdup="${x.id}">${ADI.dup}Duplicate</button>`}${x.ord?`<button type="button" class="btn ghost" data-qlxopen="${x.id}">Open quote (read-only)</button><button type="button" class="btn" data-qlxopen="o${x.ord}">Open order</button>`:`<button type="button" class="btn" data-qlxopen="${x.id}">${isPend(x)?"Open quote (read-only)":"Open quote"}</button>`}</div>`;
  if(lockX(x)) qvLock(x);
  if(T.on) triStrip(x); else if(!lockX(x)){ const a_=!x.arch&&attnTri(x); if(a_) q("#qlxQvP").querySelector(".qvhead").insertAdjacentHTML("afterend",qvAlert(a_)); }
  q("#qlxQvP").querySelector("h2").focus({preventScroll:true});
  root.querySelectorAll("tr[data-qlxrow]").forEach(t=>t.classList.toggle("qvcur",t.dataset.qlxrow===X.qv)); }
/* an order with no QOM quote: no pipeline, conversion or expiry; it opens the order */
/* an order's money in Quick view (Sam, Dec 3; Kelli, Nov 25: SCs are asked why a client was charged a balance more than anything else
   about orders): Paid, Balance due and Unshipped, on converted orders and orders with no quote alike. Without quote totals in the list
   (QOM-3336) Paid shows without its total and there's no balance */
const lsTag=t=>!t?"":` · <span class="qvls${t==="Backordered"?" bo":t==="Shipped"?" ok":""}">${t}</span>`;
const ordFacts=(x,fact)=>{ if(!x.ord) return ""; const tot=Math.round(rowTotal(x)), paid=rowPaid(x), bal=tot-paid, sh=rowShip(x);
  return fact("Paid",x.nc?`$0<small>No charge</small>`:usd0(paid)+(X.tot?`<small>of ${usd0(tot)}</small>`:""))
    +(X.tot?fact("Balance due",x.nc?"None<small>No charge</small>":bal>0?usd0(bal):`$0<small class="qlxdone">${DONE}Paid in full</small>`):"")
    +fact("Unshipped",sh?usd0(sh):`$0<small class="qlxdone">${DONE}Shipped</small>`); };
function qvOrder(x){ const i=shown.findIndex(r=>K(r)===X.qv), lines=x.rooms[0].lines, tot=rowTotal(x);
  const fact=(l,v)=>`<div><dt>${l}</dt><dd>${v}</dd></div>`;
  q("#qlxQvP").innerHTML=`<div class="qvhead">
      <div class="qvnav"><button type="button" data-qvgo="-1"${i<=0?" disabled":""} aria-label="Previous" title="Previous (↑)">${IC.prev}</button><button type="button" data-qvgo="1"${i<0||i>=shown.length-1?" disabled":""} aria-label="Next" title="Next (↓)">${IC.next}</button></div>
      <span class="qvid">Order ${x.ord} · ${esc(x.type)} · ${esc(otypeOf(x))}${x.elem?" · "+x.elem:""}</span>
      <button type="button" class="qvx" data-qvclose aria-label="Close quick view">${IC.x}</button></div>
    <div class="qvbody">
      <h2 id="qlxQvT" tabindex="-1">${esc(title(x.cust))}</h2>
      <p class="qvaddr">${esc(x.addr)}</p>
      ${''/* money first, as on a quote's Quick view (Sam, Dec 4): the subtotal was in the foot beside the buttons */}
      <dl class="qvfacts">
        ${fact("Subtotal",money(tot)+"<small>Before freight and tax</small>")}${ordFacts(x,fact)}
        ${fact("Sales consultant",x.sc?esc(x.sc):"—")}
        ${fact("Ordered",fmt(x.date))}
        ${fact("Quote",x.qk==="out"?`${hl(x.oq,words())}<small>Quoted outside QOM: nothing to open</small>`:`No quote<small>${esc(OQ[x.qk]?.tip||"Made outside QOM")}</small>`)}${payDiff(x)?fact("Payer",esc(payDiff(x))+"<small>Not the sold-to</small>"):""}
      </dl>
      <h3>${lines.length} ${lines.length===1?"line":"lines"}</h3>
      <div class="qvroom">${(st_=>lines.map((l,i)=>`<div class="qvline"><span class="qvq">${l.qty}</span><span class="qvn">${esc(l.name)}<small>${esc(l.sku)}${lsTag(st_[i])}</small></span><span class="qvp">${money(l.qty*l.unit)}</span></div>`).join(""))(lineStats(x))}</div>
    </div>
    <div class="qvfoot"><span class="qvsp"></span>
      <button type="button" class="btn ghost" data-qlxcopy="${x.ord}">${IC.copy}Copy order #</button><button type="button" class="btn" data-qlxopen="${K(x)}">Open order</button></div>`;
  if(lockX(x)) qvLock(x);
  q("#qlxQvP").querySelector("h2").focus({preventScroll:true});
  root.querySelectorAll("tr[data-qlxrow]").forEach(t=>t.classList.toggle("qvcur",t.dataset.qlxrow===X.qv)); }
/* a commercial quote or order in a residential SC's Quick view (Kelli, Dec 9): who's on it and its total, no lines, prices or actions */
function qvLock(x){ const P=q("#qlxQvP"); P.querySelectorAll(".qvbody>h3, .qvbody>.qvroom").forEach(e=>e.remove());
  P.querySelector(".qvfacts")?.insertAdjacentHTML("afterend",`<p class="qvlock">${IC.lock}<span><b>Commercial ${x.oo||x.ord?"order":"quote"}.</b> Residential consultants can see who's on it and its total, not its lines or prices, and can't open it.${x.sc?` To ask about it, contact ${esc(x.sc)}.`:""}</span></p>`);
  const f=P.querySelector(".qvfoot"); if(f) f.innerHTML=`<span class="qvsp"></span><button type="button" class="btn ghost" data-qlxcopy="${x.oo||x.ord?x.ord:x.id}">${IC.copy}Copy ${x.oo||x.ord?"order":"quote"} #</button>`; }
let qvFrom=null;
function qvOpen(id,from,tri){ qvLosing=""; T.on=!!tri; clearTimeout(T.timer); if(!tri){ T.done=false; T.empty=false; } X.qv=id; if(from) qvFrom=from; qv.hidden=false; document.body.classList.add("qlx-qv"); qvRender(); }
function qvClose(){ qv.hidden=true; document.body.classList.remove("qlx-qv"); root.querySelectorAll("tr.qvcur").forEach(t=>t.classList.remove("qvcur"));
  const wasT=T.on; T.on=false; T.done=false; T.empty=false; clearTimeout(T.timer);
  if(wasT){ const k=X.qv; X.qv=null; renderTri(); if(MODE==="top"){ (root.querySelector(`#qlxAttBody tr[data-qlxrow="${k}"] a[data-qlxopen]`)||q("[data-qlxattfold]")||q("#qlxQ"))?.focus(); return; } (!triW.hidden&&!triBtn.hidden?triBtn:q("#qlxQ"))?.focus(); return; } /* back to the button, or the search once nothing's left */
  const b=root.querySelector(`[data-qlxqv="${X.qv}"]`)||qvFrom; X.qv=null; if(b&&b.isConnected) b.focus(); }
function qvGo(d){ if(T.on){ triGo(d); return; } const i=shown.findIndex(r=>K(r)===X.qv), n=shown[i+d]; if(n){ X.qv=K(n); qvRender(); root.querySelector(`tr[data-qlxrow="${K(n)}"]`)?.scrollIntoView({block:"nearest"}); } }
/* a click on the dimmed backdrop closes Quick view and still does what it was aimed at (Sam, Nov 25: a sort header, another row or a
   filter took two clicks, the first only closing the panel) */
qv.addEventListener("click",ev=>{ if(ev.target===qv){ qvClose(); const under=document.elementFromPoint(ev.clientX,ev.clientY);
    if(under&&under!==qv) under.dispatchEvent(new MouseEvent("click",{bubbles:true,cancelable:true,view:window,clientX:ev.clientX,clientY:ev.clientY})); return; }
  const b=ev.target.closest("button"); if(!b) return; const d=b.dataset;
  if(d.qvclose!==undefined) qvClose(); else if(d.qvgo) qvGo(+d.qvgo);
  else if(d.qlxcopy){ navigator.clipboard?.writeText(d.qlxcopy).catch(()=>{}); showToast("Copied "+d.qlxcopy,"ok"); }
  else if(d.qlxopen){ const id=d.qlxopen; qvClose(); openQuote(id); }
  else if(d.qlxproj){ const p_=d.qlxproj; qvClose(); openProject(p_); }
  else if(d.qvarch) archAsk(d.qvarch,b);
  else if(d.qvdup) dupAsk(d.qvdup,b);
  else if(d.qvunarch){ const x=QL.rows.find(r=>r.id===d.qvunarch); if(!x) return; const i=shown.findIndex(r=>K(r)===K(x)); x.arch=null; render();
    /* in Archived it leaves the view, so Quick view moves on, as after Archive */
    if(shown.some(r=>K(r)===K(x))) qvRender(); else if(shown.length){ X.qv=K(shown[Math.min(Math.max(i,0),shown.length-1)]); qvRender(); } else { qvClose(); q("#qlxQ").focus(); }
    barToast(`Quote ${x.id} unarchived`,x.pipe==="Lost"?"It's still Lost, so it stays in Lost and archived. Change its pipeline status to put it back in Quotes.":"It's back in Quotes. Update its pipeline status if it's live again."); } });
qv.addEventListener("keydown",ev=>{
  if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); qvClose(); }
  else if((ev.key==="ArrowDown"||ev.key==="ArrowUp")&&!ev.target.closest("input,select")){ ev.preventDefault(); qvGo(ev.key==="ArrowDown"?1:-1); }
  else if(ev.key==="Tab"){ /* keep focus in the panel */ const f=[...qv.querySelectorAll("button:not(:disabled),[tabindex='-1']")].filter(e=>e.tagName==="BUTTON"); if(!f.length) return;
    const a=f[0], z=f[f.length-1]; if(ev.shiftKey&&(document.activeElement===a||!f.includes(document.activeElement))){ ev.preventDefault(); z.focus(); } else if(!ev.shiftKey&&document.activeElement===z){ ev.preventDefault(); a.focus(); } } });

/* ---------- Archive and Duplicate from Quick view (Dec 1; SC feedback, Leslie Petty and Annie Walsh) ----------
   SCs can't delete quotes, so they open each one and set its status to Lost or Duplicate, and it still clutters the list; some
   empty a quote's lines to $0 as a stand-in for deleting. Leslie: Lost should go away, Duplicates still matter sometimes, orders
   are never archived. Duplicating a quote (header only, or the whole quote) is their top priority: it's how they quote the same
   project in another finish, and how they get round a customer (sold-to) that can never be changed in QOM.
   Archive: production's Archive Quote (the quote's ••• menu) has been off since go-live (QOM-1152); QOM-2503 owns archive and
   unarchive. M3's ChgQuot writes the archive reason into the pipeline status (FFI1), so archiving sets the status too: a Lost
   reason becomes that Lost status, Duplicate Quote becomes Duplicate, On Hold stays On Hold.
   Duplicate: Duplicate Quote is greyed out in production's ••• menu; where it stands is a question for Max, Nick and Vicki.
   Mock only: nothing goes to QOM or M3. ---------- */
const ADI={
  arch:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8M10 12h4"/></svg>', /* Lucide archive */
  dup:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="14" height="14" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2M15 12v6M12 15h6"/></svg>', /* Lucide copy-plus */
  warn:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3M12 9v4M12 17h.01"/></svg>',
  err:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>',
  caret:'<svg class="pf-caret" width="10" height="6" viewBox="0 0 10 6" aria-hidden="true"><path d="M0 0h10L5 6z" fill="currentColor"/></svg>'};
/* production's Archive Quote reasons, in its order */
const ARCH_WHY=["Duplicate Quote",...LOST,"On Hold"];
/* orders never archive (Leslie), and a paid deposit means the client accepted the quote, so neither offers Archive */
const canArch=x=>!lockX(x)&&!x.oo&&!x.ord&&!x.arch&&!payOf(x);
const adMdy=d=>String(d.getMonth()+1).padStart(2,"0")+"/"+String(d.getDate()).padStart(2,"0")+"/"+d.getFullYear();
const adPl=(n,w)=>`${n} ${w}${n===1?"":"s"}`;
/* a small modal over Quick view: focus stays inside, Esc cancels, a click on the backdrop cancels (unless the press started inside,
   as when selecting text in a field), and focus goes back to the button that opened it */
function qlxDlg(html,opener){ const w=document.createElement("div"); w.className="dlgwrap qlxdlg"; w.innerHTML=html; document.body.append(w);
  const D={w,busy:false,close(back){ w.remove(); if(back!==false&&opener&&opener.isConnected) opener.focus(); }};
  let down=null; w.addEventListener("mousedown",ev=>{ down=ev.target; });
  w.addEventListener("click",ev=>{ if(ev.target===w&&down===w&&!D.busy) D.close(); });
  w.addEventListener("keydown",ev=>{
    if(ev.key==="Escape"){ ev.preventDefault(); ev.stopPropagation(); if(!D.busy) D.close(); return; }
    if(ev.key!=="Tab") return;
    const f=[...w.querySelectorAll("button,input,select")].filter(e=>!e.disabled&&e.getClientRects().length&&(e.type!=="radio"||e.checked||!w.querySelector(`input[type=radio][name="${e.name}"]:checked`)));
    if(!f.length){ ev.preventDefault(); return; } const i=f.indexOf(document.activeElement);
    if(ev.shiftKey&&i<=0){ ev.preventDefault(); f[f.length-1].focus(); } else if(!ev.shiftKey&&(i<0||i===f.length-1)){ ev.preventDefault(); f[0].focus(); } });
  return D; }
/* the green toast with Undo, as the like-items toast has; it stays up 8 s, longer while hovered or focused */
let adUndo=null;
function undoToast(title_,sub,undo){ barToast(title_,sub); adUndo=undo; const t=q("#ctoast"); if(!t) return;
  t.querySelector(".ctx-x")?.insertAdjacentHTML("beforebegin",'<button type="button" class="ctundo" data-qlxundo>Undo</button>');
  if(typeof ctArm==="function") ctArm(8000); }
document.addEventListener("click",ev=>{ if(!ev.target.closest?.("[data-qlxundo]")) return; const u=adUndo; adUndo=null; if(typeof hideCToast==="function") hideCToast(); if(u) u(); });
/* a row that just came back or was just made: a pale bronze wash that fades (bronze marks highlights, design audit) */
function adFlash(k){ const tr=root.querySelector(`tr[data-qlxrow="${CSS.escape(k)}"]`); if(!tr) return null; tr.classList.add("qlxjust"); setTimeout(()=>tr.classList.remove("qlxjust"),2600); return tr; }

/* Archive: a required reason, then the row leaves the list (archived quotes are hidden by default) with Undo in the toast */
function archAsk(id,opener){ const x=QL.rows.find(r=>r.id===id); if(!x||!canArch(x)) return;
  /* the reason starts on the quote's own status when it already says why (Leslie: they set Lost or Duplicate first today) */
  const pre=x.pipe==="Lost"&&x.lost?x.lost:x.pipe==="Duplicate"?"Duplicate Quote":x.pipe==="On Hold"?"On Hold":"";
  const dlg=qlxDlg(`<div class="dlg qlxadlg" role="dialog" aria-modal="true" aria-labelledby="qaT" aria-describedby="qaD">
    <h2 id="qaT" tabindex="-1">Archive quote ${x.id}?</h2>
    <p class="dlgwhat" id="qaD">Archived quotes leave your pipeline and open read-only. You can unarchive them from this list.</p>
    <dl class="ocfacts"><div><dt>Project</dt><dd>${esc(x.proj||"—")}</dd></div><div><dt>Sold to</dt><dd>${esc(title(x.cust))}</dd></div><div><dt>Pipeline status</dt><dd>${esc(x.lost||x.pipe)}</dd></div><div><dt>Subtotal</dt><dd>${money(rowTotal(x))}</dd></div></dl>
    ${isSent(x)?`<p class="qanote">${ADI.warn}<span>The client has a payment link for this quote. Archiving it stops the link working.</span></p>`:""}
    <div class="qdform"><div class="pf"><div class="pf-l"><label for="qaR">Reason</label></div>
      <div class="pf-box"><select id="qaR" required aria-required="true" aria-describedby="qaR-hint"${pre?"":' class="ph"'}><option value="" disabled${pre?"":" selected"}>Choose a reason</option>${ARCH_WHY.map(r=>`<option value="${r}"${r===pre?" selected":""}>${r}</option>`).join("")}</select>${ADI.caret}</div>
      <span class="pf-hint" id="qaR-hint">The quote's pipeline status changes to this reason.</span></div></div>
    <div class="dlgbtns"><button type="button" class="btn ghost" data-qa="cancel">Cancel</button><button type="button" class="btn" data-qa="go">${ADI.arch}Archive quote</button></div></div>`,opener);
  const sel=dlg.w.querySelector("#qaR");
  const bad=on=>{ sel.parentNode.classList.toggle("bad",on); sel.setAttribute("aria-invalid",String(on)); sel.setAttribute("aria-describedby",on?"qaR-hint qaR-err":"qaR-hint");
    const e=dlg.w.querySelector("#qaR-err"); if(on&&!e) dlg.w.querySelector("#qaR-hint").insertAdjacentHTML("afterend",`<span class="ncerr" id="qaR-err">${ADI.err}Choose a reason to archive the quote</span>`); else if(!on&&e) e.remove(); };
  sel.addEventListener("change",()=>{ sel.classList.toggle("ph",!sel.value); bad(false); });
  dlg.w.addEventListener("click",ev=>{ const b=ev.target.closest("[data-qa]"); if(!b) return;
    if(b.dataset.qa==="cancel"){ dlg.close(); return; }
    if(!sel.value){ bad(true); sel.focus(); return; }
    dlg.close(false); archDo(x,sel.value); });
  sel.focus(); }
function archDo(x,reason){ const snap=["pipe","lost","arch"].map(k=>[k,k in x,x[k]]), i=shown.findIndex(r=>K(r)===K(x)), inQv=!qv.hidden;
  x.arch={reason,date:"11/24/2026"}; /* today, in the mock */
  if(LOST.includes(reason)){ x.pipe="Lost"; x.lost=reason; } else { x.pipe=reason==="Duplicate Quote"?"Duplicate":"On Hold"; delete x.lost; }
  render();
  /* Quick view stays on the row if it's still listed (lost or archived shown), else moves to the row that took its place, so a run
     of old quotes can be archived one after another; with nothing left on the page it closes */
  if(inQv){ if(T.on) triAfter(x); else if(shown.some(r=>K(r)===K(x))) qvRender(); else if(shown.length){ X.qv=K(shown[Math.min(Math.max(i,0),shown.length-1)]); qvRender(); } else { qvClose(); q("#qlxQ").focus(); } }
  undoToast(`Quote ${x.id} archived`,`${reason}. It's in Lost and archived now, out of the list.`,()=>{
    snap.forEach(([k,has,v])=>{ if(has) x[k]=v; else delete x[k]; }); render();
    if(!qv.hidden){ X.qv=K(x); qvRender(); } else adFlash(K(x));
    barToast(`Quote ${x.id} is back`,"Archive undone. Its pipeline status is what it was."); }); }

/* ---------- Pipeline status and Est. conversion, edited in Quick view (Sam, Dec 3) ----------
   SCs set Lost or Duplicate today by opening the quote and changing Status (Annie, Dec 1 sync), and an action item says "update the
   date or the status", so both can be changed in the panel, beside the facts they're decided on, without the 5 to 15 s quote load.
   They stay on the quote page (Details) too. A change saves at once (a write to M3, as Header Information makes; for Pauline) and counts
   as your edit, with Undo. Lost asks for a reason (M3's statuses are one per reason) and hides the quote from the list, as Lost does.
   Not on converted, paid or archived quotes, or orders. Crossover Order (migrated) isn't offered, only kept if it's the current one */
const canEd=x=>!lockX(x)&&!x.oo&&!x.ord&&!x.arch&&!payOf(x);
const toIso=m=>m?m.slice(6)+"-"+m.slice(0,2)+"-"+m.slice(3,5):"", toMdy=i=>i?i.slice(5,7)+"/"+i.slice(8,10)+"/"+i.slice(0,4):"";
let qvLosing=""; /* the quote whose status was just set to Lost, waiting for its reason */
function edFacts(x,cv){ const losing=qvLosing===K(x), cur=losing?"Lost":x.pipe;
  /* the pipeline status picker shared with New quote (window.qomPipe in proposal.js; Sam, Dec 3): each status with its dot, as in the list */
  const opts=PIPE.map(p=>p[0]).filter(v=>v!=="Crossover Order"||x.pipe==="Crossover Order");
  const reason=cur==="Lost"?`<div class="qvsel qvreason"><select id="qvLost" aria-label="Why it was lost"${losing?' class="ph"':""}>${losing?'<option value="" selected disabled>Why was it lost?</option>':""}${LOST.map(l=>`<option value="${l}"${!losing&&l===x.lost?" selected":""}>${lostShort(l)}</option>`).join("")}</select>${ADI.caret}</div>`
    +(losing?`<small class="qvlosthint">Lost quotes are hidden from the list. <button type="button" class="qvlinkb" data-qvlostx>Cancel</button></small>`:""):"";
  return `<div class="qved"><dt><label id="qvPipe-l" for="qvPipe">Pipeline status</label></dt><dd><div class="qvsel qvpipe">${window.qomPipe.button("qvPipe",{opts,cur,pick:v=>qvPipePick(x,v),label:"qvPipe-l"})}${ADI.caret}${window.qomPipe.list("qvPipe","qvPipe-l")}</div>${reason}</dd></div>
    <div class="qved"><dt><label for="qvConv">Est. conversion</label></dt><dd><input type="date" id="qvConv" value="${toIso(cv)}" min="${ymdIso(TODAY)}">${cv&&isStale(x)?`<small class="stale">${IC.clock}Date passed. Update it or the status.</small>`:cv&&isSoon(x)?`<small>${IC.cal}In ${daysTo(cv)} ${daysTo(cv)===1?"day":"days"}</small>`:""}</dd></div>`; }
function edSave(x,set,title_,sub){ const keys=["pipe","lost","conv","edited","editedT","lastBy","myEd","myEdT"], snap=keys.map(k=>[k,k in x,x[k]]), tfC=x.built?tfv("conv"):"";
  const i=shown.findIndex(r=>K(r)===K(x)); set(x);
  const t=adNow(); Object.assign(x,{edited:"11/24/2026",editedT:t,lastBy:QL.ME,myEd:"11/24/2026",myEdT:t}); /* it's your edit, so it comes up under Last edited */
  render();
  if(T.on) triAfter(x); else if(shown.some(r=>K(r)===K(x))) qvRender(); else if(shown.length){ X.qv=K(shown[Math.min(Math.max(i,0),shown.length-1)]); qvRender(); } else { qvClose(); q("#qlxQ").focus(); }
  undoToast(title_,sub,()=>{ snap.forEach(([k,has,v])=>{ if(has) x[k]=v; else delete x[k]; }); if(x.built) try{ TF.conv=tfC; }catch(e){} render();
    if(!qv.hidden){ X.qv=K(x); qvRender(); } else adFlash(K(x)); barToast(`Quote ${x.id} is back as it was`,"Change undone."); }); }
function qvPipePick(x,v){ if(!canEd(x)) return;
  if(v==="Lost"){ qvLosing=K(x); qvRender(); q("#qvLost")?.focus(); return; }
  if(v===x.pipe){ qvLosing=""; qvRender(); q("#qvPipe")?.focus(); return; } /* back to the status it had while Lost waited for a reason: nothing to save */
  qvLosing=""; edSave(x,y=>{ y.pipe=v; delete y.lost; },`Quote ${x.id} is ${v}`,X.archV&&!x.arch?"Pipeline status saved. It's back in Quotes.":"Pipeline status saved."); q("#qvPipe")?.focus(); }
qv.addEventListener("change",ev=>{ const t=ev.target, x=ALL().find(r=>K(r)===X.qv); if(!x||!canEd(x)) return;
  if(t.id==="qvLost"){ const v=t.value; if(!v) return; qvLosing="";
    edSave(x,y=>{ y.pipe="Lost"; y.lost=v; },`Quote ${x.id} marked lost`,`${lostShort(v)}. It's in Lost and archived now, out of the list.`); return; }
  if(t.id==="qvConv"){ const v=toMdy(t.value); if(!v) return;
    edSave(x,y=>{ y.conv=v; if(y.built) try{ TF.conv=v; }catch(e){} },`Quote ${x.id} closes ${fmt(v)}`,"Est. conversion date saved."); q("#qvConv")?.focus(); } });
qv.addEventListener("click",ev=>{ if(ev.target.closest("[data-qvlostx]")){ qvLosing=""; qvRender(); q("#qvPipe")?.focus(); } });
/* Duplicate: whole quote or header only, with the customer changeable (a duplicate is how SCs change the sold-to) */
const adCusts=()=>{ const m=new Map(); QL.rows.forEach(r=>{ if(r.cust) m.set(r.cust,(m.get(r.cust)||0)+1); }); return [...m].map(([name,n])=>({name,n})).sort((a,b)=>a.name.localeCompare(b.name)); };
const adFind=t=>{ const w=t.toLowerCase().split(/\s+/).filter(Boolean); return adCusts().filter(c=>w.every(x=>c.name.toLowerCase().split(/[\s,&]+/).some(p=>p.startsWith(x)))); };
/* last edited: now, but never before the open quote's 2:14 PM, so a new duplicate always sorts first under Last edited */
let adMin=14*60+14;
function adNow(){ const d=new Date(); adMin=Math.min(1439,Math.max(d.getHours()*60+d.getMinutes(),adMin+1)); const h=Math.floor(adMin/60);
  return `${h%12||12}:${String(adMin%60).padStart(2,"0")} ${h<12?"AM":"PM"}`; }
const OPEN_PIPE=["Predictable","Feasible","Possible","Lead"];
function dupAsk(id,opener){ const src=QL.rows.find(r=>r.id===id); if(!src) return;
  const rooms=rowRooms(src), nr=rooms.length, nl=rooms.reduce((a,r)=>a+r.lines.length,0), sp=specOf(src), cv=rowConv(src), ad=rowAddr(src);
  /* a duplicate is a live quote: it keeps an open forecast status, and starts at QOM's default (Predictable) from Lost, Duplicate,
     On Hold or Crossover Order. It expires by QOM's rule from today: 30 days Residential, 18 months Commercial */
  const pipe=OPEN_PIPE.includes(src.pipe)?src.pipe:"Predictable";
  const exp=new Date(TODAY); if(src.type==="Commercial") exp.setMonth(exp.getMonth()+18); else exp.setDate(exp.getDate()+30);
  const whole=nl?`Header, ${adPl(nr,"room")} and ${adPl(nl,"line")}`:nr?`Header and ${adPl(nr,"room")}, no lines yet`:"Header; no rooms or lines yet";
  const S_={what:"all",cust:src.cust,query:"",act:0,res:[],proj:src.proj||"",desc:src.desc||"",tried:false};
  const custHtml=()=>{ const bad=S_.tried&&!S_.cust;
    if(S_.cust) return `<div class="pf-l"><label for="qdC">Customer (sold-to)</label></div>
      <div class="pf-box ncpicked"><input id="qdC" value="${esc(title(S_.cust))}" readonly aria-readonly="true" aria-describedby="qdC-hint"><button type="button" class="ncchg" data-qd="chg" aria-label="Change customer">Change</button></div>
      <span class="pf-hint" id="qdC-hint">${S_.cust!==src.cust?`Changed from ${esc(title(src.cust))}. `:""}A quote's customer can't be changed once it's created, so pick it here.</span>`;
    return `<div class="pf-l"><label for="qdC" id="qdC-l">Customer (sold-to)</label></div>
      <div class="ncwrap"><div class="pf-box nccombo${bad?" bad":""}">${IC.search}<input id="qdC" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="qdList" autocomplete="off" placeholder="Search by customer name" value="${esc(S_.query)}" aria-invalid="${bad}" aria-describedby="qdC-hint${bad?" qdC-err":""}"></div><ul class="nclist" id="qdList" role="listbox" aria-labelledby="qdC-l" hidden></ul></div>
      <span class="pf-hint" id="qdC-hint">It was ${esc(title(src.cust))} on ${src.id}. <button type="button" class="qlxarchb" data-qd="keep">Keep ${esc(title(src.cust))}</button></span>${bad?`<span class="ncerr" id="qdC-err">${ADI.err}Pick a customer</span>`:""}`; };
  const body=()=>`<div class="dlg qlxddlg" role="dialog" aria-modal="true" aria-labelledby="qdT" aria-describedby="qdD">
    <h2 id="qdT" tabindex="-1">Duplicate quote ${src.id}</h2>
    <p class="dlgwhat" id="qdD">A new quote with its own number, in the same project${sp.firm?` with ${esc(sp.firm)}`:""}.</p>
    <div class="qdform">
      <fieldset class="qdcopy"><legend>What to copy</legend>
        <label class="qdopt"><input type="radio" name="qdwhat" value="all"${S_.what==="all"?" checked":""}><span><b>Whole quote</b><small>${whole}</small></span></label>
        <label class="qdopt"><input type="radio" name="qdwhat" value="head"${S_.what==="head"?" checked":""}><span><b>Header only</b><small>Customer, project, specifier and dates. No lines.</small></span></label></fieldset>
      <div class="pf">${custHtml()}</div>
      <div class="ncrow">
        <div class="pf"><div class="pf-l"><label for="qdP">Project name</label></div><div class="pf-box"><input id="qdP" value="${esc(S_.proj)}" autocomplete="off" aria-describedby="qdP-hint"></div><span class="pf-hint" id="qdP-hint">Keep it to file the copy under the same project.</span></div>
        <div class="pf"><div class="pf-l"><label for="qdDs">Quote description</label></div><div class="pf-box"><input id="qdDs" value="${esc(S_.desc)}" autocomplete="off" aria-describedby="qdDs-hint"></div><span class="pf-hint" id="qdDs-hint">Say what's different, like the finish.</span></div></div>
      <div class="ncdef"><div><b>New:</b> its own quote number · Status <b>${pipe}</b> · Expires <b>${fmt(adMdy(exp))}</b></div><div class="ncnote">Its payment link, freight and any order stay with ${src.id}.</div></div>
    </div>
    <div class="dlgbtns"><span class="nclive" role="status" aria-live="polite">${dlg&&dlg.busy?'<span class="sr">Creating the quote in M3</span>':S_.tried&&!S_.cust?"Pick a customer to create the quote":""}</span><button type="button" class="btn ghost" data-qd="cancel">Cancel</button><button type="button" class="btn" data-qd="go"${dlg&&dlg.busy?' aria-disabled="true"':""}>${dlg&&dlg.busy?'<span class="ncspin" aria-hidden="true"></span>Creating the quote in M3…':`${ADI.dup}Create quote`}</button></div></div>`;
  let dlg=null; dlg=qlxDlg(body(),opener);
  const paint=sel=>{ dlg.w.innerHTML=body(); if(dlg.busy) dlg.w.querySelectorAll("input,button:not([data-qd=go])").forEach(e=>{ e.disabled=true; }); dlg.w.querySelector(sel)?.focus(); };
  function list(force){ const inp=dlg.w.querySelector("#qdC"), ul=dlg.w.querySelector("#qdList"); if(!ul) return; const t=S_.query.trim();
    if(!t&&!force){ ul.hidden=true; inp.setAttribute("aria-expanded","false"); inp.removeAttribute("aria-activedescendant"); return; }
    const m=adFind(t); S_.res=m; S_.act=Math.min(Math.max(S_.act,0),Math.max(m.length-1,0));
    ul.innerHTML=m.length?m.map((c,i)=>`<li role="option" id="qdO${i}" data-qdi="${i}" aria-selected="${i===S_.act}"><b>${esc(title(c.name))}</b><span>Sold to on ${adPl(c.n,"quote")}</span></li>`).join(""):`<li class="ncnone" role="option" aria-disabled="true">No customer matches “${esc(t)}”. Try another spelling.</li>`;
    ul.hidden=false; inp.setAttribute("aria-expanded","true"); if(m.length) inp.setAttribute("aria-activedescendant","qdO"+S_.act); else inp.removeAttribute("aria-activedescendant");
    dlg.w.querySelector("#qdO"+S_.act)?.scrollIntoView({block:"nearest"}); }
  const pick=name=>{ S_.cust=name; S_.query=""; paint("#qdP"); };
  function create(){ if(dlg.busy) return; if(!S_.cust){ S_.tried=true; paint("#qdC"); return; }
    dlg.busy=true; paint("[data-qd=go]");
    setTimeout(()=>{ dlg.busy=false; dlg.close(false); /* M3 answers a moment after Create, as for New quote */
      const nid=String(Math.max(...QL.rows.map(r=>+r.id||0))+1), proj=S_.proj.trim();
      QL.rows.push({m3:"",id:nid,status:"Not yet converted",project:proj,proj,cust:S_.cust,payer:S_.cust,desc:S_.desc.trim(),sc:QL.ME,type:src.type,
        date:"11/24/2026",exp:adMdy(exp),pipe,ord:"",addr:ad||"",conv:cv||"",specFirm:sp.firm,specName:sp.name,edited:"11/24/2026",editedT:adNow(),from:src.id,
        rooms:S_.what==="all"?rooms.map(r=>({name:r.name,lines:r.lines.map(l=>({sku:l.sku,name:l.name,qty:l.qty,unit:l.unit}))})):[]});
      if(!qv.hidden) qvClose(); X.page=1; setTab("quotes");
      const tr=adFlash(nid); (tr?.querySelector(".c-id a")||q("#qlxQ")).focus();
      barToast(`Quote ${nid} created from ${src.id}`,`${S_.what==="all"?(nl?`${adPl(nr,"room")} and ${adPl(nl,"line")} copied`:"Header copied"):"Header only, no lines"}. Sold to ${title(S_.cust)}.`); },1400); }
  /* the customer combobox (New quote's pattern): type to search, arrows move, Enter picks, Esc closes the list before the dialog */
  dlg.w.addEventListener("keydown",ev=>{ const t=ev.target;
    if((t.id==="qdP"||t.id==="qdDs")&&ev.key==="Enter"){ ev.preventDefault(); create(); return; }
    if(t.id!=="qdC"||S_.cust) return; const ul=dlg.w.querySelector("#qdList"), open=ul&&!ul.hidden, m=S_.res||[];
    if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); if(!open){ list(true); return; } if(m.length){ S_.act=(S_.act+(ev.key==="ArrowDown"?1:-1)+m.length)%m.length; list(true); } }
    else if(ev.key==="Enter"){ ev.preventDefault(); if(open&&m[S_.act]) pick(m[S_.act].name); }
    else if(ev.key==="Escape"&&open){ ev.preventDefault(); ev.stopPropagation(); ul.hidden=true; t.setAttribute("aria-expanded","false"); } },true);
  dlg.w.addEventListener("input",ev=>{ const t=ev.target;
    if(t.id==="qdC"&&!S_.cust){ S_.query=t.value; S_.act=0; list(); } else if(t.id==="qdP") S_.proj=t.value; else if(t.id==="qdDs") S_.desc=t.value; });
  dlg.w.addEventListener("change",ev=>{ if(ev.target.name==="qdwhat") S_.what=ev.target.value; });
  dlg.w.addEventListener("mousedown",ev=>{ const o=ev.target.closest("[data-qdi]"); if(o){ ev.preventDefault(); pick(S_.res[+o.dataset.qdi].name); } });
  dlg.w.addEventListener("focusout",ev=>{ if(ev.target.id==="qdC") setTimeout(()=>{ const ul=dlg.w.querySelector("#qdList"); if(ul&&document.activeElement?.id!=="qdC"){ ul.hidden=true; dlg.w.querySelector("#qdC")?.setAttribute("aria-expanded","false"); } },0); });
  dlg.w.addEventListener("click",ev=>{ const b=ev.target.closest("[data-qd]"); if(!b||dlg.busy) return; const k=b.dataset.qd;
    if(k==="cancel") dlg.close(); else if(k==="chg"){ S_.cust=""; S_.query=""; paint("#qdC"); } else if(k==="keep"){ S_.cust=src.cust; S_.tried=false; paint("#qdC"); } else if(k==="go") create(); });
  dlg.w.querySelector('input[name="qdwhat"]:checked').focus(); }

/* ---------- events ---------- */
/* an order's data for the order page (orderpage.js, Dec 3): everything the list knows about it, as plain values */
window.qlxOrderData=ord=>{ const x=ALL().find(r=>r.ord===ord); if(!x) return null; const st=lineStats(x); let k=0;
  return {ord:x.ord,odate:x.odate,type:x.type,sub:subOf(x),otype:otypeOf(x),elem:x.elem||"",cust:title(x.cust||""),proj:x.proj||"",addr:rowAddr(x)||x.addr||"",desc:x.desc||"",
    spec:specOf(x),sc:x.sc||"",payer:payDiff(x)||title(x.cust||""),quote:x.oo?null:{id:x.id,date:x.date},src:x.src||"",qtext:x.oo?oqTxt(x):"",nc:!!x.nc,m3:x.m3||"",
    total:Math.round(rowTotal(x)),paid:rowPaid(x),unshipped:rowShip(x),tot:X.tot,
    rooms:rowRooms(x).map(r=>({name:r.name||"Order",lines:r.lines.map(l=>({qty:l.qty,name:l.name,sku:l.sku,unit:x.nc?0:l.unit,status:st[k++]||"Shipped"}))}))}; };
window.qlxOpenQuote=id=>openQuote(id);
/* every order, for global search's Orders group (proposal.js, Dec 3) */
window.qlxOrders=()=>ALL().filter(r=>r.ord&&(X.com||r.type!=="Commercial")).map(r=>({ord:r.ord,cust:title(r.cust||""),proj:r.proj||"",quote:r.oo?"":r.id})); /* for the order page's From quote link */
function openQuote(id){ { const r=ALL().find(z=>z.id===id||"o"+z.ord===id); if(r&&lockX(r)){ showToast("Commercial quotes and orders can't be opened by residential consultants."); return; } } if(id==="6000024967"){ fillOpenQuote(); setPage("quote"); } else if(id[0]==="o"){ if(window.qomOpenOrder) window.qomOpenOrder(id.slice(1)); else showToast(`Opens order ${id.slice(1)}.`); } else showToast("Only quote 6000024967 is built in the prototype."); }
function closePops(){ root.querySelectorAll(".qlxpop").forEach(p=>{ p.hidden=true; p.parentNode.querySelector(".qlxpb").setAttribute("aria-expanded","false"); }); }
function setTab(t,focus){ if(t==="projects") X.proj=""; if(t!=="projects") X.qoTab=t; if(t===X.tab){ render(); return; } X.sortBy[X.tab]=[X.sort,X.dir]; X.tab=t; [X.sort,X.dir]=X.sortBy[t]; X.page=1; X.found=""; X.archV=false; closePops(); Object.assign(X.dt,{f:"",from:"",to:"",pre:"",custom:false}); /* Closing and Ordered are different dates */
  try{ localStorage.setItem("qom-v5-qlxtab",t); }catch(e){} render(); navLabels(); if(focus) ((X.pages||(X.split&&t==="projects"))&&!X.proj?q("#qlxQ"):q("#qlxTab-"+t)).focus(); }
/* an exact quote or order number that's only on the other tab switches to it, and says why
   (a converted quote's number finds its order) */
function search(v){ X.q=v.trim(); X.page=1; X.found=""; const ws=words();
  if(ws.length===1&&/^\d{8,}$/.test(ws[0])&&!rowsFor(X.tab).length){ const o=X.tab==="quotes"?"orders":"quotes", hit=rowsFor(o).find(x=>x.id===ws[0]||x.ord===ws[0]);
    const ah=o&&!X.archV&&rowsFor("quotes",true).find(x=>!vis(x)&&x.id===ws[0]);
    if(ah&&X.tab==="quotes"){ X.archV=true; X.found=ah.arch?`Quote ${ah.id} is archived: ${esc(ah.arch.reason)}`:`Quote ${ah.id} is ${esc(pipeName(ah))}`; render(); return; }
    /* stay on this tab (Annie, Dec 1: Quotes should never pull up orders, and the other way round); say where it is instead */
    if(hit) X.found=(o==="orders"&&hit.id===ws[0]?`Quote ${hit.id} was converted to order ${hit.ord}, so it's on Orders`:`${TABS[o].one[0].toUpperCase()+TABS[o].one.slice(1)} ${ws[0]} is on ${TABS[o].name}`)+`. <button type="button" class="qlxarchb" data-qlxtab="${o}">Show it</button>`; }
  render(); }
let tq=null; q("#qlxQ").addEventListener("input",ev=>{ clearTimeout(tq); tq=setTimeout(()=>search(ev.target.value),200); });
q("#qlxQ").addEventListener("keydown",ev=>{ if(ev.key==="Enter"){ clearTimeout(tq); search(ev.target.value); }
  else if(ev.key==="Escape"&&ev.target.value){ ev.preventDefault(); ev.stopPropagation(); clearQ(); } });
/* our own clear button (Sam, Nov 25), the filters' × in place of Chrome's blue one; shows once there's text, Esc does the same */
const syncQx=()=>{ q("#qlxQx").hidden=!q("#qlxQ").value; };
function clearQ(){ const i=q("#qlxQ"); i.value=""; clearTimeout(tq); syncQx(); search(""); i.focus(); }
q("#qlxQ").addEventListener("input",syncQx);
q("#qlxQx").addEventListener("click",clearQ);
q("#qlxSpecQ").addEventListener("input",ev=>{ X.specQ=ev.target.value; renderSpecList(); });
q("#qlxSpecQ").addEventListener("keydown",ev=>{ if(ev.key==="Escape"&&ev.target.value){ ev.preventDefault(); ev.stopPropagation(); ev.target.value=""; X.specQ=""; renderSpecList(); } });
/* a click anywhere on the search box puts the cursor in it (PostHog, Nov 2026: today's list had 389 dead clicks from 95 people on the
   empty part of its search row, around and below today's thin underlined field, which is only 27px tall) */
root.querySelector(".qlxsearch").addEventListener("mousedown",ev=>{ if(ev.target.closest("input,button")) return; ev.preventDefault(); q("#qlxQ").focus(); });
/* tabs: arrow keys move between them (automatic activation), Home and End jump */
root.querySelector(".qlxtabs").addEventListener("keydown",ev=>{ if(!["ArrowLeft","ArrowRight","Home","End"].includes(ev.key)) return; ev.preventDefault();
  const ks=Object.keys(TABS), i=ks.indexOf(X.tab); setTab(ev.key==="Home"?ks[0]:ev.key==="End"?ks[ks.length-1]:ks[(i+(ev.key==="ArrowRight"?1:ks.length-1))%ks.length],true); });
/* rows per page: a listbox like the filter pills' popovers, opening upward; arrows move, Enter or a click picks, Esc closes.
   The Sort menu (Dec 1) works the same way, opening downward */
["#qlxSizePop"].forEach(s=>q(s).addEventListener("keydown",ev=>{ const o=[...q(s).children], i=o.indexOf(document.activeElement);
  if(ev.key==="ArrowDown"||ev.key==="ArrowUp"){ ev.preventDefault(); o[(i+(ev.key==="ArrowDown"?1:o.length-1))%o.length].focus(); }
  else if(ev.key==="Home"||ev.key==="End"){ ev.preventDefault(); o[ev.key==="Home"?0:o.length-1].focus(); }
  else if(ev.key==="Tab") closePops(); }));
root.addEventListener("change",ev=>{ const d=ev.target.dataset;
  if(d.qlxlost){ ev.target.checked?X.lostX.delete(d.qlxlost):X.lostX.add(d.qlxlost); if(X.lostX.size===LOST.length){ X.pipes.delete("Lost"); X.lostX.clear(); } X.page=1; render(); q(`[data-qlxlost="${d.qlxlost}"]`)?.focus(); return; }
  if(d.qlxpipe){ ev.target.checked?X.pipes.add(d.qlxpipe):X.pipes.delete(d.qlxpipe); if(d.qlxpipe==="Lost") X.lostX.clear(); X.page=1; render(); q(`[data-qlxpipe="${d.qlxpipe}"]`)?.focus(); return; }
  if(d.qlxot){ ev.target.checked?X.otypes.add(d.qlxot):X.otypes.delete(d.qlxot); X.page=1; render(); q(`[data-qlxot="${d.qlxot}"]`)?.focus(); return; }
  if(d.qlxspec!==undefined){ ev.target.checked?X.specs.add(d.qlxspec):X.specs.delete(d.qlxspec); X.page=1; render(); q(`[data-qlxspec="${CSS.escape(d.qlxspec)}"]`)?.focus(); return; }
  if(ev.target.id==="qlxDtFrom"||ev.target.id==="qlxDtTo"){ X.dt[ev.target.id==="qlxDtFrom"?"from":"to"]=ev.target.value; X.dt.pre=""; X.page=1; render(); q("#"+ev.target.id)?.focus(); return; }
  if(d.qlxtype!==undefined){ X.type=d.qlxtype; X.page=1; render(); q(`[data-qlxtype="${d.qlxtype}"]`)?.focus(); return; }
  if(d.qlxval!==undefined){ X.val=+d.qlxval; X.page=1; render(); q(`[data-qlxval="${d.qlxval}"]`)?.focus(); return; } });
const POPS={otype:"#qlxOtPop",pipe:"#qlxPipePop",size:"#qlxSizePop",spec:"#qlxSpecPop",date:"#qlxDatePop"};
root.addEventListener("click",ev=>{ const b=ev.target.closest("button,a"); const d=b?b.dataset:{};
  if(d.hmq){ openQuote(d.hmq); return; }
  if(d.qlxproj!==undefined){ ev.stopPropagation(); openProject(d.qlxproj); return; }
  if(d.qlx==="projects"){ closeProject(true); return; }
  if(d.qlx==="noproj"){ closeProject(false); q("#qlxQ").focus(); return; }
  if(d.qlxdtm){ const v=d.qlxdtm, [a_,b_]=monthRange(+v.slice(0,4),+v.slice(5,7)-1); if(X.dt.from===a_&&X.dt.to===b_&&!X.dt.pre) Object.assign(X.dt,{from:"",to:"",pre:""}); else Object.assign(X.dt,{from:a_,to:b_,pre:"",custom:false}); X.page=1; render(); q(`[data-qlxdtm="${v}"]`)?.focus(); return; }
  if(d.qlxdtc){ X.dt.custom=true; renderDatePop(); q("#qlxDtFrom")?.focus(); return; }
  if(d.qlxdtp){ const p_=(DTPRE[X.tab]||DTPRE.quotes).find(z=>z[0]===d.qlxdtp); if(X.dt.pre===d.qlxdtp) Object.assign(X.dt,{from:"",to:"",pre:""}); else { const [a,b]=p_[2](); Object.assign(X.dt,{from:a,to:b,pre:d.qlxdtp,custom:false}); } X.page=1; render(); q(`[data-qlxdtp="${d.qlxdtp}"]`)?.focus(); return; }
  if(d.qlx==="attx"){ const was=new Set(attnX); attnList().forEach(({x,a})=>attnX.add(x.id+":"+a.l)); saveAttnX(); render(); q("#qlxQ")?.focus();
    undoToast("Needs your attention dismissed","It comes back when you reload the page, or when something new needs attention.",()=>{ attnX=was; saveAttnX(); render(); }); return; }
  if(d.qlxcopy){ ev.stopPropagation(); navigator.clipboard?.writeText(d.qlxcopy).catch(()=>{}); showToast("Copied "+d.qlxcopy,"ok"); return; }
  if(d.qlxqv){ ev.stopPropagation(); qvOpen(d.qlxqv,b); return; }
  if(d.qlxopen){ ev.preventDefault(); openQuote(d.qlxopen); return; }
  if(d.qlxpop){ const p=q(POPS[d.qlxpop]), was=!p.hidden; closePops(); if(!was){ p.hidden=false; b.setAttribute("aria-expanded","true"); (p.querySelector("input")||p.querySelector('[aria-selected="true"]'))?.focus(); } return; }
  if(d.qlxsize){ X.size=+d.qlxsize; X.page=1; q("#qlxSizeV").textContent=d.qlxsize; q("#qlxSizePop").querySelectorAll("[data-qlxsize]").forEach(o=>o.setAttribute("aria-selected",o===b)); closePops(); render(); q(".qlxsizeb").focus(); return; }
  if(d.qlxtab){ setTab(d.qlxtab,true); return; }
  if(d.qlxclr){ ev.stopPropagation(); const k=d.qlxclr; if(k==="type") X.type=""; else if(k==="pipe"){ X.pipes.clear(); X.lostX.clear(); } else if(k==="spec") X.specs.clear(); else if(k==="otype") X.otypes.clear(); else if(k==="date") Object.assign(X.dt,{from:"",to:"",pre:""}); else X.val=0; X.page=1; closePops(); render(); q({type:"#qlxTypeW",pipe:"#qlxPipeW",val:"#qlxValW",spec:"#qlxSpecW",date:"#qlxDateW"}[k]+" .qlxpb")?.focus(); return; }
  if(d.qlxwho!==undefined){ X.who=d.qlxwho; X.page=1; render(); return; }
  if(d.qlxsort){ if(!setSort(d.qlxsort)) return; render(); q(`[data-qlxsort="${d.qlxsort}"]`).focus(); return; }
  if(d.qlxsortby){ setSort(d.qlxsortby); closePops(); render(); q("#qlxSortW .qlxpb").focus(); return; } /* the Sort menu: same as a header click */
  if(d.qlxpage){ X.page=+d.qlxpage; render(); q("#qlxPager [aria-current]")?.focus(); q("#qlTitle").scrollIntoView({block:"start"}); return; }
  if(d.qlx==="new"){ q("#qlNew").click(); return; }
  if(d.qlx==="clearpipe"){ X.pipes.clear(); X.lostX.clear(); render(); return; }
  if(d.qlxhide){ const k=d.qlxhide; X[k]=!X[k]; X.page=1; render(); root.querySelector(`[data-qlxhide="${k}"]`)?.focus(); return; }
  if(d.qlx==="showhidden"){ X.arch=true; X.expd=true; X.page=1; render(); return; }
  if(d.qlx==="archv"){ X.archV=true; X.arch=false; X.page=1; X.found=""; closePops(); render(); q("#qlxArchT")?.focus(); return; }
  if(d.qlx==="archx"){ X.archV=false; X.page=1; X.found=""; render(); q("[data-qlx=archv]")?.focus()||q("#qlxQ")?.focus(); return; }
  if(d.qlx==="retry"){ LD.err=false; LD.errSig=null; LD.retried=true; render(); q("#qlxQ").focus(); return; }
  if(d.qlx==="everyone"){ X.who="all"; X.page=1; render(); return; }
  if(d.qlx==="clear"){ X.archV=false; X.otypes.clear(); X.specs.clear(); X.specQ=""; q("#qlxSpecQ").value=""; Object.assign(X.dt,{f:"",from:"",to:"",pre:""}); X.pipes.clear(); X.arch=false; X.expd=false; X.lostX.clear(); X.found=""; X.val=0; X.type="";  X.q=""; q("#qlxQ").value=""; syncQx(); X.page=1; closePops(); render(); q("#qlxQ").focus(); return; }
  if(ev.target.closest("[data-qlxattfold]")){ const L=attnList(); attFold=attFold?null:L.map(({x,a})=>x.id+":"+a.l); try{ attFold?localStorage.setItem("qom-v5-attnfold",JSON.stringify(attFold)):localStorage.removeItem("qom-v5-attnfold"); }catch(e){} render(); q("[data-qlxattfold]")?.focus(); return; }
  if(ev.target.closest("[data-qlxattmore]")){ attMore=!attMore; render(); q("[data-qlxattmore]")?.focus(); return; }
  if(b) return;
  /* anywhere else on a row opens its Quick view again (Sam, Dec 3). It did from Nov 25; on Dec 1 a row click opened the quote or order
     (from Annie's notes, the side preview confused her), but in the Dec 1 sync the SCs liked the side panel because a wrong click
     doesn't lose your search. The eye at the row's end stays as the signifier, and the quote or order number still opens it directly.
     Projects rows open the project. Text selection doesn't. */
  const pr=ev.target.closest("tr[data-qlxprow]"); if(pr&&!String(getSelection())){ openProject(pr.dataset.qlxprow); return; }
  const tr=ev.target.closest("tr[data-qlxrow]"); if(tr&&!String(getSelection())){ if(tr.hasAttribute("data-qlxtri")){ T.done=false; T.empty=false; qvOpen(tr.dataset.qlxrow,tr,true); triSay(); } else qvOpen(tr.dataset.qlxrow,tr.querySelector(".qlxqvb")); } });
/* project rows open with Enter or Space too */
root.addEventListener("keydown",ev=>{ const pr=ev.target.closest?.("tr[data-qlxprow]"); if(pr&&ev.target===pr&&(ev.key==="Enter"||ev.key===" ")){ ev.preventDefault(); openProject(pr.dataset.qlxprow); } });
document.addEventListener("click",ev=>{ if(!ev.target.closest(".qlxpill")) closePops(); });
root.addEventListener("keydown",ev=>{ if(ev.key==="Escape"){ const open=root.querySelector(".qlxpop:not([hidden])"); if(open){ ev.stopPropagation(); closePops(); open.parentNode.querySelector(".qlxpb").focus(); } } });

/* ---------- wrap v2 and the switch ---------- */
const oRender=renderQL; renderQL=function(){ oRender.apply(this,arguments); render(); };
/* Opening quote 6000024967 from the list or Home (a row, Quick view's Open quote, Home's recent quotes) opens it with its lines (Sam, Nov 25):
   the prototype starts on the empty "Fresh quote" scenario, so an empty quote switches to Normal's mock lines first.
   New quote's own flow (from the create form) isn't affected. */
function fillOpenQuote(){ if(quoteLines().length) return; const sc=document.getElementById("scenario"); if(!sc) return;
  sc.value="normal"; sc.dispatchEvent(new Event("change",{bubbles:true})); }
document.addEventListener("click",ev=>{ if(ev.target.closest?.('[data-hmq="6000024967"]')) fillOpenQuote(); },true); // Home's recent quotes
const oSetPage=setPage; setPage=function(p){ if(!qv.hidden) qvClose(); if(p==="quotes"&&LD.mode!=="ok"){ clearTimeout(LD.t); Object.assign(LD,{busy:false,sig:null,prev:null}); } /* opening the list loads it again */ const r=oSetPage.apply(this,arguments); if(document.body.classList.contains("page-quotes")) document.title=(X.on?pageName():"Quotes")+" · QOM"; setTimeout(markCur,0); return r; };
/* one place for quotes and orders (Sam, Nov 25): with the redesign on, the nav has one item, "Quotes & orders", and no Orders;
   the page title and breadcrumb follow. Off shows today's separate Quotes and Orders. The top bar is built after this layer,
   so the labels are set again once the page has loaded */
const NAME="Quotes & orders";
/* Tabs or separate pages (Sam, Dec 4; demo bar "List navigation"): separate pages puts Quotes, Orders and Projects in the nav
   as pages of their own, with no tabs except inside a project. Same data and list either way */
try{ const v_=localStorage.getItem("qom-v5-qlxpages"); X.pages=v_==="on"; X.split=v_==="split"; }catch(e){}
/* Quotes & orders plus Projects (Sam, Dec 4, a third option, ?nav=split): quotes and orders are the same thing at two stages, so they
   share one nav item, one search and Quotes / Orders tabs; a project holds both, so Projects is its own nav item and page (no tabs),
   and a project keeps its Quotes / Orders tabs. On Projects a search says what it also finds in Quotes & orders */
const navVal=()=>X.split?"split":X.pages?"on":"off";
/* a link can pick it (Sam, Dec 4, for sending to SCs): ?nav=tabs or ?nav=pages, which is then remembered like the switch */
try{ const nv=new URLSearchParams(location.search).get("nav"); if(nv==="tabs"||nv==="pages"||nv==="split"){ X.pages=nv==="pages"; X.split=nv==="split"; localStorage.setItem("qom-v5-qlxpages",navVal());
  /* these links go to SCs (Sam, Dec 4), so the prototype controls start hidden; "Show prototype controls" at the top right brings them back */
  if(typeof setProto==="function") setProto(false); } }catch(e){}
document.body.classList.toggle("qlx-pages",!!X.pages); document.body.classList.toggle("qlx-split",!!X.split);
const pageName=()=>X.pages?(X.archV?"Quotes":TABS[X.tab].name):X.split&&X.tab==="projects"&&!X.archV?"Projects":NAME;
window.qlxNavName=t=>X.on&&X.pages?(t?TABS[t].name:pageName()):X.on&&X.split?(t==="projects"||(!t&&pageName()==="Projects")?"Projects":NAME):NAME; /* breadcrumbs on the quote and order pages */
/* the extra words ⌘K matches on (proposal.js): delivery address and specifier */
window.qlxExtra=(kind,key)=>{ if(kind==="project"&&!ALL().some(x=>x.proj===key)) return ""; const r=kind==="project"?projOf(key):ALL().find(x=>kind==="order"?x.ord===key:x.id===key); if(!r) return "";
  const a=kind==="project"?r.addrs.join(" · "):rowAddr(r), sp=kind==="project"?{firm:r.specs.map(v=>v.firm).join(", "),name:r.specs.length===1?r.specs[0].name:""}:specOf(r); return [a,sp&&sp.firm,sp&&sp.name].filter(Boolean).join(" · "); };
const navA=()=>[...document.querySelectorAll(".rail a.rlink, #tnBar .tnlinks a")];
const navTab=a=>a.dataset.nav==="quotes"?"quotes":({Orders:"orders",Projects:"projects"})[a.textContent.trim()];
/* the current page in the nav follows the list's page; a quote is under Quotes */
function markCur(){ if(!X.on||!(X.pages||X.split)) return; const B=document.body.classList, home=B.contains("page-home");
  const cur=home?"":!B.contains("page-quotes")?"quotes":X.proj?(X.projFrom==="projects"?"projects":X.projFrom||"quotes"):X.archV?"quotes":X.tab;
  navA().forEach(a=>{ const t=navTab(a); if(!t) return; const on=X.split?(t==="projects")===(cur==="projects")&&!!cur:t===cur; a.classList.toggle("cur",on); if(on) a.setAttribute("aria-current","page"); else a.removeAttribute("aria-current"); }); }
document.addEventListener("click",ev=>{ if(!X.on||!(X.pages||X.split)) return; const a=ev.target.closest?.(".rail a.rlink, #tnBar .tnlinks a, .qcrumbs a[data-nav=\"quotes\"], a.qback, #qCrumb a"); if(!a) return;
  let t=navTab(a)||(a.dataset.nav==="quotes"?"quotes":""); if(!t) return;
  if(X.split&&t!=="projects") t=X.tab!=="projects"?X.tab:(X.qoTab||"quotes"); /* Quotes & orders goes back to the tab you were on */
  X.proj=""; X.archV=false; if(X.tab!==t) setTab(t); else { render(); navLabels(); }
  if(t==="quotes") return; /* v2's own data-nav handler opens the page */
  ev.preventDefault(); ev.stopImmediatePropagation(); setPage("quotes"); scrollTo(0,0); },true);
window.qlxShowTab=t=>{ if(TABS[t]) setTab(t); };
/* Where you are in the list, for the address (Sam, Dec 9: a refresh must stay on the page with the same thing open). wayback.js writes it
   (?page=quotes&tab=quotes|orders|projects|archived, or ?page=project&project=<name>&tab=…&from=projects|orders) and the start-up below
   and Back / Forward read it with qlxGoto. Only the tab, the Lost and archived view and an open project: not the search, filters or Quick view */
window.qlxWhere=()=>X.on?{tab:X.archV?"archived":X.tab,proj:X.proj||"",from:X.proj&&X.projFrom&&X.projFrom!=="quotes"?X.projFrom:""}:null;
window.qlxGoto=s=>{ if(!X.on||!s) return; closePops(); const tabOf=t=>TABS[t]&&!(t==="projects"&&V1)?t:"";
  if(s.proj&&projList().some(P=>P.name===s.proj)){ X.proj=""; X.archV=false; openProject(s.proj); X.projFrom=tabOf(s.from)||"quotes";
    const t=tabOf(s.tab); if(t&&t!=="projects"&&t!==X.tab) setTab(t); else { render(); navLabels(); } return; }
  X.proj=""; const want=s.tab==="archived"?"quotes":s.tab, t=tabOf(want)||X.tab, av=s.tab==="archived"&&t==="quotes", sw=t!==X.tab;
  if(sw) setTab(t); /* setTab renders, with the archived view off */
  if(!sw||av){ X.archV=av; if(av){ X.arch=false; X.page=1; X.found=""; } render(); }
  navLabels(); };
function setText(el,t){ if(!el) return; const rl=el.querySelector(".rl"); if(rl){ rl.textContent=t; return; }
  const n=[...el.childNodes].reverse().find(c=>c.nodeType===3&&c.textContent.trim()); if(n) n.textContent=t; else el.append(t); }
function navLabels(){ const t=X.on?pageName():"Quotes", nm=X.on?(X.pages?"Quotes":NAME):"Quotes";
  root.classList.toggle("qlx-splitproj",!!(X.split&&X.tab==="projects"&&!X.proj));
  document.querySelectorAll('.rail a.rlink[data-nav="quotes"], #tnBar .tnlinks a[data-nav="quotes"]').forEach(a=>setText(a,nm));
  [...document.querySelectorAll(".rail a.rlink, #tnBar .tnlinks a")].filter(a=>["Orders","Projects"].includes(a.textContent.trim())).forEach(a=>{ a.hidden=(X.on&&!X.pages&&!(X.split&&a.textContent.trim()==="Projects"))||(V1&&a.textContent.trim()==="Projects"); if(!X.pages&&!X.split){ a.classList.remove("cur"); a.removeAttribute("aria-current"); } });
  /* back links named for the page they go to */
  setText(q("#qlxArch .qlxback"),X.on&&X.pages?"Quotes":NAME); document.querySelectorAll("a.qback").forEach(a=>setText(a,X.on&&X.pages?"Quotes":NAME));
  document.querySelectorAll('.qcrumbs a[data-nav="quotes"]').forEach(a=>{ a.textContent=X.on&&X.pages?"Quotes":NAME; }); /* both fold into Quotes & orders (Projects: Dec 1, Leslie Petty) */
  const h=q("#qlTitle"); if(h) h.textContent=t; setText(q("#qlCrumb")," "+t);
  /* the breadcrumbs drop "Projects ›" with the redesign on (Sam, Dec 1: Projects is off the nav, folded into Quotes & orders);
     they show with the side nav and on phones. Off restores today's "Projects › Quotes" */
  const qc=q("#qlCrumb"), pc=q("#qCrumb");
  [qc,pc].forEach(c=>{ if(c&&!c.dataset.orig) c.dataset.orig=c.innerHTML; });
  if(X.on){ const ic=(qc?.querySelector("svg")?.outerHTML)||"";
    if(qc) qc.innerHTML=ic+t; if(pc) pc.innerHTML=ic+`<a href="#" class="crumblink" data-nav="quotes">${nm}</a> <span>›</span> # 6000024967`; }
  else [qc,pc].forEach(c=>{ if(c&&c.dataset.orig) c.innerHTML=c.dataset.orig; });
  if(document.body.classList.contains("page-quotes")&&!document.body.classList.contains("page-order")) document.title=t+" · QOM"; markCur(); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",navLabels); else setTimeout(navLabels,0);
function apply(){ document.body.classList.toggle("qlx-on",X.on); if(!X.on&&!qv.hidden) qvClose(); if(X.on) render(); renderTri(); navLabels(); }
/* the Waterworks brand bronze as the accent (Jen's deck, Nov 25): on by default, remembered in the browser */
let bronze=true; try{ bronze=localStorage.getItem("qom-v5-bronze")!=="off"; }catch(e){}
document.body.classList.toggle("qlx-bronze",bronze);
const bsw=q("#qlxBronze"); if(bsw){ bsw.checked=bronze; bsw.addEventListener("change",()=>{ bronze=bsw.checked; try{ localStorage.setItem("qom-v5-bronze",bronze?"on":"off"); }catch(e){} document.body.classList.toggle("qlx-bronze",bronze); }); }
const lsw=document.createElement("label"); lsw.title="v5 only: how the Quotes & orders list answers. Slow shows loading; Error shows the error state (Try again works the second time).";
lsw.innerHTML=`List data <select id="qlxData" autocomplete="off"><option value="ok">Normal</option><option value="slow">Slow (loading)</option><option value="error">Error</option></select>`;
q("#qlxOn")?.closest("label")?.after(lsw);
const trsw=document.createElement("label"); trsw.title="v5 only (Dec 4): where Needs your attention goes. Top of the list: a group above the table's rows. Title button: a button in the title row that steps through your quotes in Quick view, with three reasons (Paid, order held; expiring or recently expired; Conv. date passed over 14 days). Off shows the right-hand box.";
trsw.innerHTML=`Needs your attention <select id="qlxTri" autocomplete="off"><option value="top">Top of the list</option><option value="button">Title button</option><option value="box">Box (before)</option></select>`; q("#qlxOn")?.closest("label")?.after(trsw);
q("#qlxTri").value=MODE; q("#qlxTri").addEventListener("change",e=>{ MODE=e.target.value; TRI=MODE!=="box"; try{ localStorage.setItem("qom-v5-attnmode",MODE); }catch(er){} if(!qv.hidden) qvClose(); render(); renderTri(); });
const psw=document.createElement("label"); psw.title="v5 only (Dec 4): Tabs is one Quotes & orders page with Quotes, Orders and Projects tabs. Separate pages puts Quotes, Orders and Projects in the nav as pages of their own (tabs only inside a project); a search says what it also finds on the other pages, and ⌘K searches everything, addresses and specifiers included.";
psw.innerHTML=`List navigation <select id="qlxPages" autocomplete="off"><option value="tabs">Tabs</option><option value="pages">Separate pages</option><option value="split">Quotes &amp; orders + Projects</option></select>`; q("#qlxOn")?.closest("label")?.after(psw);
q("#qlxPages").value=X.split?"split":X.pages?"pages":"tabs"; q("#qlxPages").addEventListener("change",e=>{ X.pages=e.target.value==="pages"; X.split=e.target.value==="split"; try{ localStorage.setItem("qom-v5-qlxpages",navVal()); }catch(er){} document.body.classList.toggle("qlx-pages",X.pages); document.body.classList.toggle("qlx-split",X.split); if(X.split&&X.tab==="projects"&&!X.proj) setTab(X.qoTab||"quotes"); X.archV=false; render(); navLabels(); markCur(); });
const rsw=document.createElement("label"); rsw.title="v5 only: who's signed in. The Mine / team / everyone control means different things for a residential SC (Annie: Mine, Chicago showroom, All residential) and a commercial one (Leslie: Mine, Commercial West, Everyone). Dec 1 sync and Dec 8 comment.";
rsw.innerHTML=`Signed in as <select id="qlxRole" autocomplete="off"><option value="resi">Residential SC, Chicago showroom</option><option value="com">Commercial SC</option></select>`; lsw.after(rsw);
try{ if(localStorage.getItem("qom-v5-role")==="com") X.role="com"; }catch(e){} q("#qlxRole").value=X.role;
q("#qlxRole").addEventListener("change",e=>{ X.role=e.target.value; try{ localStorage.setItem("qom-v5-role",X.role); }catch(er){} X.page=1; render(); });
const csw=document.createElement("label"); csw.title="v5 only: the SC's commercial-access flag. Off hides commercial quotes and orders, and the Type filter, as production does.";
csw.innerHTML=`<input type="checkbox" id="qlxCom" checked autocomplete="off"> Commercial access`; rsw.after(csw);
const tsw=document.createElement("label"); tsw.title="v5 only: off shows the list as v1 would be if the backend can't add a quote total (QOM-3336): no Total column, Total filter or sort, and no balance due on Orders.";
tsw.innerHTML=`<input type="checkbox" id="qlxTot" checked autocomplete="off"> Quote totals in list`; csw.after(tsw);
q("#qlxTot").addEventListener("change",e=>{ X.tot=e.target.checked; document.body.classList.toggle("qlx-nototal",!X.tot); if(!X.tot){ X.val=0; if(X.sort==="tot"){ [X.sort,X.dir]=X.tab==="orders"?["odate",-1]:["id",-1]; } } X.page=1; render(); });
q("#qlxCom").addEventListener("change",e=>{ X.com=e.target.checked; if(!X.com) X.type=""; X.page=1; render(); });
q("#qlxData").addEventListener("change",e=>{ LD.mode=e.target.value; clearTimeout(LD.t); Object.assign(LD,{busy:false,err:false,sig:null,errSig:null,retried:false,prev:null}); render(); });
const sw=q("#qlxOn"); if(sw){ sw.checked=X.on; sw.addEventListener("change",()=>{ X.on=sw.checked; try{ localStorage.setItem("qom-v5-qlx",X.on?"on":"off"); }catch(e){} apply(); }); }
apply();
addEventListener("load",()=>{ if(X.on) render(); }); /* again once Home (a later script) has loaded, for Pick up where you left off */
/* the prototype opens on Quotes & orders (Sam, Nov 25; it opened on the quote page). A scenario link (?scenario=…) or ?page=quote
   still opens the quote page; ?page=home opens Home. Runs once every layer has loaded */
setTimeout(()=>{ /* the address as opened: v2 writes ?scenario=fresh into the address bar while it loads */
  let href=location.href; try{ href=performance.getEntriesByType("navigation")[0]?.name||href; }catch(e){}
  const u=new URL(href).searchParams, pg=(u.get("page")||"").toLowerCase();
  const back=()=>{ try{ history.replaceState(history.state,"",href); }catch(e){} }; /* drop the ?scenario=fresh v2 added, so a refresh stays here */
  /* ?page= says where you were (Sam, Dec 9; wayback.js writes it on every move), so a refresh lands there: quote, home, new (the form, empty),
     order&order=<number>, quotes&tab=…, project&project=<name>. A scenario or view with no page still opens the quote page */
  if(pg==="quote"||(!pg&&(u.has("scenario")||u.has("view")))) return;
  if(pg==="home"){ setTimeout(()=>{ window.qomOpenHome?.(); back(); },200); return; } /* after the quote page's own start-up, which leaves Home */
  if(X.on) setPage("quotes");
  /* the order page and the form are later layers, and the page is big enough that the parser yields between scripts, so they may not have run yet */
  const rest=()=>{ if(pg==="order"&&u.get("order")&&window.qomOpenOrder) window.qomOpenOrder(u.get("order"));
    else if(pg==="new"&&window.qomOpenCreate) window.qomOpenCreate();
    else if(pg==="quotes"||pg==="project") window.qlxGoto?.({tab:u.get("tab")||"",proj:pg==="project"?u.get("project")||"":"",from:u.get("from")||""});
    back(); };
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",rest,{once:true}); else rest(); },0);
})();
</script>
