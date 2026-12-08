<script>
/* QOM-3706 (Sam, Dec 8): required plumbing in the refreshed quote layout. Wraps v2's crLabel; the grouping is in plumbing.css.
   Each label is a grey badge in the line's alert slot (under the item info, before any alerts and the delivery fields), the neutral
   alert .rb.unk that "Stock status unavailable" uses. v2 draws it inside the name block, so moveLabels() moves it after every render.
   An attached valve's label names its trim by SKU, as production's legacy layout does ("Required plumbing for HGPB10-NWH"): trims often
   differ only by finish and long names get cut off. Every label carries production's tooltip, word for word (sp-fe
   utils/required-plumbing-coverage.ts and line-item-grid's requiredPlumbingTooltip). Coverage and attachment are unchanged. */
(()=>{
  const PROVIDES="Meets plumbing requirements for an item in this room; move it directly under that item to attach it.";
  const NOT_NEEDED="Meets no plumbing requirements in this room; remove it unless the client still wants it.";
  const fullName=sku=>{ const p=CAT.find(x=>x.sku===sku); return p?(p.fin?`${p.name} in ${p.fin}`:p.name):sku; };
  // Attachment, as production has it since Kelley's Nov 23 decisions (qom-meta openspec/changes/qom-2561-required-plumbing/design.md 6, 14, 15).
  // 14: a line attaches by position alone, whatever its quantity, also when the quote loads. v2's crLoad marked a loaded valve whose
  //     quantity didn't match its trim's as loose (l.pa=false); that rule was dropped, so crAttach ignores the flag and crLoad does nothing.
  crAttach=function(r){ const out=new Map(); if(!CR.on) return out; let cur=null;
    r.lines.forEach(l=>{ const p=CAT.find(x=>x.sku===l.sku);
      if(cur&&crAllOpts(CAT.find(x=>x.sku===cur.sku)).includes(crBase(l.sku))){ out.set(l,cur); return; }
      cur=crOpts(p)?l:null; });
    return out; };
  crLoad=function(){};
  // 15: removing a trim leaves its attached valves in place as ordinary lines, worked out again by position (a valve now directly under
  //     another trim that lists it attaches there). No second question and no note in the remove dialog; Undo brings the trim back alone.
  //     sp-fe knows a line is plumbing only through the plumbing sets it holds this session, so a valve left behind reads "Not needed by
  //     any item in this room" until the page is reloaded, then it's an ordinary line with no label.
  const SEEN=new Set(); // plumbing SKUs of every trim removed this session (a reload clears it)
  dropLine=function(rm,idx,name){
    const l0=rm.lines[idx], p0=CAT.find(x=>x.sku===l0.sku); crAllOpts(p0).forEach(s=>SEEN.add(s));
    const ls=rm.lines.splice(idx,1); S.dirty=true;
    if(rm.lines.length){ S.undo={room:rm.name,line:ls[0],lines:ls,idx,name}; renderQuote(); renderRoomMenu(); $("#undoBtn")?.focus(); return; }
    rm.lines.push(...ls); removeRoom(rm.name,name); };
  const oRemoveDialog=openRemoveDialog;
  openRemoveDialog=function(){ const r=oRemoveDialog.apply(this,arguments); document.querySelector("#rmDialog .rpdel")?.remove(); return r; };
  // The QOM-2561 scenario loaded HNTRV-34 (1) right under HNTVC-N (2) to show a loose "Provides…" valve; under the any-quantity rule it
  // attaches. It now loads one line lower, under the rain shower head, so it stays loose and every label state still shows.
  const fixScenario=q=>{ const r=q?.rooms?.find(x=>x.name==="Primary Shower"); if(!r) return false; const i=r.lines.findIndex(l=>l.sku==="HNTRV-34");
    if(i<1||r.lines[i-1].sku!=="HNTVC-N"||r.lines[i+1]?.sku!=="UNRSH10-N") return false; const [v]=r.lines.splice(i,1); r.lines.splice(i+1,0,v); return true; };
  const fixAll=()=>{ const a=fixScenario(S.quote); fixScenario(S.base); if(a) renderQuote(); };
  fixAll(); document.getElementById("scenario")?.addEventListener("change",()=>setTimeout(fixAll,0));
  const NOT_NEEDED_LBL=`<small class="rplbl none" title="${esc(NOT_NEEDED)}">${RP_ICON}Not needed by any item in this room</small>`;
  // the badge: each label leaves the name block for the alert slot, as <div class="rb unk rpchip …">. A MutationObserver catches every
  // render (renderQuote and the later layers' wrappers of it); once moved, nothing is left in .nm to move, so it doesn't loop.
  const moveLabels=()=>document.querySelectorAll(".line .nm .rplbl").forEach(lb=>{
    const line=lb.closest(".line"), chip=document.createElement("div");
    chip.className="rb unk rpchip"+(lb.classList.contains("att")?" att":lb.classList.contains("none")?" none":"");
    if(lb.title) chip.title=lb.title; chip.innerHTML=lb.innerHTML; lb.remove();
    const slot=[...line.children].find(c=>c.classList.contains("rb")||c.classList.contains("shiprow"));
    if(slot) slot.before(chip); else line.appendChild(chip); });
  new MutationObserver(()=>{ if(document.querySelector(".line .nm .rplbl")) moveLabels(); }).observe(document.body,{childList:true,subtree:true});

  const oLabel=crLabel;
  crLabel=function(r,l){ const h=oLabel.apply(this,arguments);
    if(!h){ const p=CAT.find(x=>x.sku===l.sku); return CR.on&&SEEN.has(crBase(l.sku))&&!crAllOpts(p).length?NOT_NEEDED_LBL:h; }
    if(h.includes('class="rplbl att"')){ const t=crCover(r).att.get(l); if(!t) return h;
      return `<small class="rplbl att" title="${esc("Meets plumbing requirements for: "+fullName(t.sku))}">${RP_ICON}<span>Required plumbing for <span class="rpsku">${esc(t.sku)}</span></span></small>`; }
    if(h.includes('class="rplbl none"')) return h.replace('class="rplbl none"',`class="rplbl none" title="${esc(NOT_NEEDED)}"`);
    return h.replace('class="rplbl"',`class="rplbl" title="${esc(PROVIDES)}"`); };
})();
</script>
