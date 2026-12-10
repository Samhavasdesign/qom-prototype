<script>
/* Kits and BIBs on quote lines (Sam, Dec 10; showroom feedback via Max: QOM's stock for kits and BIBs can't be trusted, so SCs
   check each part by hand). A kit is a line type 4 item with component lines in M3; a BIB is line type 4 with none (sp-ux's
   reconciliation spec: one assembled unit; production labels both "KIT/BIB", QOM-1144). Three changes, all on the default view:
   1. A kit's ATP comes from its parts: the number of whole kits its parts can make (the fewest of any part), on the compact
      line ("ATP 1 · 2 of 3 parts need attention") and in the details row, with the kit's own M3 figure in the tooltip.
   2. A kit's contents are reachable with Show details off: "3 products · Show" after the Kit tag opens the same contents box;
      folded by default. The kit alert's "Expand the kit to review" points at it.
   3. Each part in the contents shows its status as a badge (red or amber) rather than coloured text.
   And a BIB is tagged "BIB", with no contents to show: M3 has no parts for it, so its ATP is its own.
   Mock: a BIB (ESWMT-B) in the Normal quote's Bar room, and the Henry Shower Kit and the BIB in the Commercial quote's Primary
   Suite. Not done: a kit's estimated delivery date from its latest part (still the kit's own). */
(()=>{
  // a BIB: one assembled item, no component lines (made-up item)
  const base=CAT.find(x=>x.sku==="ESLAV-B");
  if(base&&!CAT.some(x=>x.sku==="ESWMT-B")) CAT.push({...base, sku:"ESWMT-B", style:"ESWMT", name:"Easton Wall Mount Lavatory Faucet Set", sec:"Spout and two lever handles, ships assembled", stock:3, price:1840, bib:true, lt:"BIB", jde:undefined, same:undefined});
  const BIB_LINE=()=>({sku:"ESWMT-B",qty:1,unit:1840,rdd:"12/19/2026"});
  const addTo=(q,room,lines)=>{ const r=q&&q.rooms&&q.rooms.find(x=>x.name===room); if(!r) return; lines.forEach(l=>{ if(!r.lines.some(x=>x.sku===l.sku)) r.lines.push(l); }); };
  addTo(RES_QUOTE,"Bar",[BIB_LINE()]);
  if(S.scenario==="normal"&&S.view!=="commercial") addTo(S.quote,"Bar",[BIB_LINE()]);
  const oCom=QUOTES.commercial;
  QUOTES.commercial=function(){ const q=oCom.apply(this,arguments); addTo(q,"Primary Suite",[{sku:"HNSHW-KIT-N",qty:1,unit:2390,rdd:"12/19/2026"},{...BIB_LINE(),unit:1840}]); return q; };
  if(S.scenario==="normal"&&S.view==="commercial") addTo(S.quote,"Primary Suite",[{sku:"HNSHW-KIT-N",qty:1,unit:2390,rdd:"12/19/2026"},BIB_LINE()]);

  const KO=new Set(); // compact kit lines whose contents are open (room|sku); folded by default
  const key=(r,l)=>r.name+"|"+l.sku;
  const lineOf=el=>{ const r=S.quote.rooms.find(x=>x.name===el.dataset.lroom), l=r&&r.lines.find(x=>x.sku===el.dataset.lsku), p=l&&CAT.find(x=>x.sku===l.sku); return p?{r,l,p}:null; };
  // whole kits the parts can make: the fewest of any part, each part's ATP over how many one kit uses
  const kitAtp=p=>Math.min(...p.kit.map(c=>{ const cp=CAT.find(x=>x.sku===c.sku); return Math.floor(((cp&&cp.stock)||0)/c.qty); }));
  const partsBad=(r,l)=>{ const res=RISK&&RISK.by[key(r,l)]; return (res&&res.kit)||[]; };
  const atpTip=(p,n)=>`Kit ATP is how many whole kits its parts can make in ${typeof LINE_WH!=="undefined"?LINE_WH:"USC"}: the fewest of any part. ${p.kit.map(c=>{ const cp=CAT.find(x=>x.sku===c.sku); return `${cp.sku} ATP ${cp.stock||0}${c.qty>1?` (${c.qty} per kit)`:""}`; }).join(", ")}. M3's figure for the kit itself is ${p.stock||0}.`;

  function paint(){
    document.querySelectorAll("#rooms .line[data-lsku]").forEach(el=>{ const x=lineOf(el); if(!x) return; const {r,l,p}=x;
      const pn=el.querySelector(":scope>.nm>.pn");
      if(p.bib&&pn&&!pn.querySelector(".bibtag")) pn.insertAdjacentHTML("beforeend",` <span class="tag note kitinl bibtag" title="Ships as one assembled item. M3 has no separate parts for it, so its ATP is its own.">BIB</span>`);
      if(!p.kit) return;
      const n=kitAtp(p), bad=partsBad(r,l), tot=p.kit.length;
      const note=bad.length?` · ${bad.length} of ${tot} part${tot===1?"":"s"} need${bad.length===1?"s":""} attention`:"";
      // 1. ATP from the parts: compact caption line
      const ma=el.querySelector(".lmeta .lma");
      if(ma&&!ma.dataset.kit){ ma.dataset.kit="1"; ma.textContent=`ATP ${n.toLocaleString("en-US")}${note}`; ma.classList.toggle("kbadtxt",!!bad.length);
        const lm=ma.closest(".lmeta"); lm.title=lm.title.replace(/Available to Promise \(ATP\) .*$/,`Available to Promise (ATP) ${n}, from its parts. `+atpTip(p,n)); }
      // and the details row with Show details on
      const dt=[...el.querySelectorAll(".pdet .dtw")].find(d=>/Available to Promise/.test(d.textContent));
      if(dt&&!dt.dataset.kit){ dt.dataset.kit="1"; const b=dt.querySelector("b"), t=b&&b.nextSibling; if(t&&t.nodeType===3) t.textContent=` ${n.toLocaleString("en-US")} from its parts${note} `;
        const tip=dt.querySelector(".dtip>span:first-child"); if(tip) tip.textContent=atpTip(p,n); }
      // 2. contents reachable with Show details off
      if(!S.det){ const tag=pn&&pn.querySelector(".kitinl");
        if(tag&&!pn.querySelector(".kitc")){ const open=KO.has(key(r,l));
          tag.insertAdjacentHTML("afterend",` <button type="button" class="kit-toggle kitc" data-kitc="${esc(key(r,l))}" aria-expanded="${open}">${tot} products · ${open?"Hide":"Show"}</button>`);
          if(open&&!el.querySelector(":scope>.kitbox")){ const after=[...el.querySelectorAll(":scope>.rb,:scope>.cpx,:scope>.lflag,:scope>.fcnote")].pop()||el.querySelector(":scope>.lacts");
            const html=kitBox(r,l,p)||kitBoxOpen(r,l,p); if(after) after.insertAdjacentHTML("afterend",html); } } }
      // the alert points at the toggle
      el.querySelectorAll(":scope>.rb span").forEach(s=>{ if(/Expand the kit to review\./.test(s.innerHTML)) s.innerHTML=s.innerHTML.replace("Expand the kit to review.",S.det?"See the kit's contents below.":KO.has(key(r,l))?"See the contents below.":"Show the kit's contents to review."); });
      // 3. each part's status as a badge
      el.querySelectorAll(".kitbox .kitrow2 .ktag:not(.kbadge)").forEach(t=>t.classList.add("kbadge"));
    }); }
  // kitBox returns "" when v2's own toggle has folded it (S.kitClosed); the compact toggle opens it regardless
  const kitBoxOpen=(r,l,p)=>{ const k=l.sku+r.name, was=S.kitClosed; S.kitClosed=was.filter(x=>x!==k); try{ return kitBox(r,l,p); } finally{ S.kitClosed=was; } };

  document.addEventListener("click",e=>{ const b=e.target.closest&&e.target.closest("[data-kitc]"); if(!b) return;
    e.preventDefault(); e.stopPropagation(); const k=b.dataset.kitc; KO.has(k)?KO.delete(k):KO.add(k); renderQuote();
    document.querySelector(`[data-kitc="${CSS.escape(k)}"]`)?.focus(); },true);

  const oRQ=renderQuote; renderQuote=function(){ oRQ.apply(this,arguments); paint(); };
  // search results: a BIB is tagged too (kits already read "Kit · 3 products")
  const oRR=renderResults; renderResults=function(){ oRR.apply(this,arguments);
    document.querySelectorAll('button[data-tray="ESWMT-B"]').forEach(btn=>{ const nm=btn.closest(".name"); if(nm&&!nm.querySelector(".bibtag")) nm.querySelector(".pn")?.insertAdjacentHTML("afterend",` <span class="tag note bibtag" title="Ships as one assembled item, with no separate parts">BIB</span>`); }); };
  if(typeof RISK!=="undefined") RISK=computeRisk();
  renderQuote();
})();
</script>
