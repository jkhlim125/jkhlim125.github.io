// Reconstructed architecture and recorded per-layer counts. No inference or fabricated activations.
(() => {
  const D=window.UROP_NETWORK;if(!D)return;
  const C={ink:'#272727',muted:'#666',line:'#bcbcbc',pale:'#e4e4e4',accent:'#007f75',light:'#63a69e'};
  const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const n=v=>v.toLocaleString('en-US');const pct=v=>(100*v).toFixed(1)+'%';
  const text=(x,y,s,size=15,fill=C.ink,anchor='start',weight=400)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${esc(s)}</text>`;
  const path=(d,stroke=C.ink,extra='')=>`<path d="${d}" stroke="${stroke}" fill="none" ${extra}/>`;
  const rect=(x,y,w,h,fill,stroke='none',extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
  function graph({compact=false,selected=null}={}){
    const W=compact?900:1200,H=compact?530:435;
    const x0=compact?180:220,dx=compact?91:132,bw=compact?57:83,cy=compact?196:173;
    const id=compact?'un-home':'un-detail';
    let body=(compact?text(38,28,'RadioML port · 6-input LUTs',18,C.muted):'')+`<defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="${C.ink}"/></marker></defs>`;
    const arrow=`marker-end="url(#${id}-arrow)"`;
    // Two input branches and the two 8-channel LUT quantizers, then concatenation.
    const ix=compact?38:32,qx=compact?83:94,qw=compact?45:57;
    body+=text(ix,cy-82,'I / Q',compact?22:18,C.ink,'start',500)+text(ix,cy+88,'2 × 128',compact?18:15,C.muted);
    for(const [j,label] of ['I','Q'].entries()){
      const y=cy-25+j*50;
      body+=text(ix,y+5,label,17,C.muted)+path(`M${ix+18} ${y}H${qx}`)+rect(qx,y-15,qw,30,C.ink)+text(qx+qw/2,y+6,'LUT',compact?15:14,'white','middle',500);
      body+=path(`M${qx+qw} ${y}H${x0-35}V${cy}`);
    }
    body+=path(`M${x0-35} ${cy}H${x0-7}`,C.ink,arrow);
    body+=text(qx+qw/2,cy+67,'16 × 128',compact?17:14,C.muted,'middle');
    // Actual convolution blocks, with symbolic tensor thickness and logged dimensions.
    D.layers.forEach((l,i)=>{
      const x=x0+i*dx,h=50+Math.log2(l.out_channels/32)*18,y=cy-h/2;
      const active=selected===l.name;
      body+=`<g class="un-layer${active?' is-selected':''}" data-layer="${l.name}"${compact?'':` tabindex="0" role="button" aria-pressed="${active}" aria-label="${l.name}: ${l.out_channels} channels, length ${l.out_length}; ${pct(l.fraction_removed)} of LUT inputs pruned"`}>`;
      body+=rect(x+8,y-8,bw,h,C.light)+rect(x+4,y-4,bw,h,'#368d82')+rect(x,y,bw,h,C.accent,C.ink);
      body+=text(x+bw/2,cy+6,String(l.out_channels),compact?22:24,'white','middle',600);
      body+=text(x+bw/2,cy+69,l.name.replace('lut_',''),compact?16:15,C.ink,'middle',500);
      body+=text(x+bw/2,cy+91,`${l.out_channels} × ${l.out_length}`,compact?15:14,C.muted,'middle');
      if(active)body+=rect(x-5,y-13,bw+18,h+18,'none',C.ink,'class="un-selection"');
      if(i<5)body+=path(`M${x+bw+8} ${cy}H${x+dx-7}`,C.ink,arrow);
      // Same layer order under the graph: bars show final removed input slots.
      const by=compact?369:333,bh=compact?25:21;
      body+=rect(x,by,bw,bh,C.pale)+rect(x+bw*(1-l.fraction_removed),by,bw*l.fraction_removed,bh,C.accent);
      body+=text(x+bw/2,by+bh+25,pct(l.fraction_removed),compact?17:15,C.ink,'middle',active?600:400);
      body+='</g>';
      // Residuals: from each preceding convolution to the addition after this one.
      if(i>0){
        const px=x0+(i-1)*dx+bw+(i>1?13:8),ex=x+bw+13;
        const ay=cy-(i===2||i===4?100:78);
        body+=path(`M${px} ${cy}V${ay}H${ex}V${cy-9}`,C.muted);
        body+=`<circle cx="${ex}" cy="${cy}" r="8" fill="${C.ink}"/>`+text(ex,cy+4,'+',12,'white','middle',600);
        if(!compact&&(i===2||i===4))body+=rect((px+ex)/2-31,ay-10,63,18,'white')+text((px+ex)/2,ay+3,'pool + pad',11,C.muted,'middle');
      }
    });
    if(compact){
      for(let group=0;group<3;group++)body+=text(x0+group*2*dx+dx/2+bw/2,56,`Stage ${group+1}`,20,C.ink,'middle',500);
    }
    const end=x0+5*dx+bw+22,hx=compact?805:1113;
    body+=path(`M${end} ${cy}H${hx-9}`,C.ink,arrow)+rect(hx,cy-25,compact?53:59,50,C.ink)+text(hx+(compact?26.5:29.5),cy+7,'11',24,'white','middle',600);
    body+=text(hx+(compact?26.5:29.5),cy+69,'classes',compact?17:15,C.ink,'middle');
    body+=text(hx+(compact?26.5:29.5),cy+91,'pool · linear',compact?13:12,C.muted,'middle');
    body+=rect(x0,compact?317:292,12,12,C.accent)+text(x0+20,compact?328:303,'Pruned LUT inputs, by layer',compact?19:15,C.ink);
    body+=text(x0,compact?478:416,`${n(D.totals.pruned_inputs)} / ${n(D.totals.original_inputs)} input slots removed`,compact?20:15,C.muted);
    return `<svg xmlns="http://www.w3.org/2000/svg" class="un-svg" viewBox="0 0 ${W} ${H}" role="${compact?'img':'group'}" aria-label="RadioML LUT model: two input quantizers, six residual LUT convolutions and a linear classifier; recorded pruning fractions by layer"><style>.un-svg text{font-family:Helvetica,Arial,sans-serif}.un-svg path,.un-svg rect,.un-svg circle{stroke-width:2.5;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}.un-svg .un-selection{stroke-width:3}.un-svg .un-layer{cursor:pointer}.un-svg .un-layer:focus{outline:none}.un-svg .un-layer:focus>rect:first-child{stroke:#272727;stroke-width:3}</style><rect width="${W}" height="${H}" fill="white"/>${body}</svg>`;
  }
  window.UropNetwork={graph};
  const root=document.getElementById('uropNetwork');if(!root)return;
  let selected='lut_conv14';
  root.innerHTML=`<div class="un-intro"><div><h3>Layer details</h3><p>Select a convolution layer to view its pruning counts.</p></div><p class="un-scope">Model structure and recorded pruning.</p></div><div class="un-scroll" tabindex="0" aria-label="Model architecture; scroll horizontally on a narrow screen"><div class="un-graph"></div></div><div class="un-inspector" aria-live="polite"></div><p class="un-evidence">Structure from saved code and the logged configuration. BatchNorm, binary activations and dropout are omitted. Blocks show tensor dimensions, not activations. Counts cover convolution layers only; input quantizers are excluded. Resource savings are analytical.</p><a class="un-curve-link" href="#radioFig">Return to the learning curves</a>`;
  const host=root.querySelector('.un-graph'),inspector=root.querySelector('.un-inspector');
  function select(id,focus=false){
    selected=id;const l=D.layers.find(x=>x.name===id);if(!l)return;
    host.innerHTML=graph({selected});
    inspector.innerHTML=`<div class="un-layer-info"><p class="un-kicker">Selected layer</p><h3>${esc(l.name)}</h3><p>${l.in_channels} input channels → ${l.out_channels} output channels<br>Kernel 3 · stride ${l.stride} · output length ${l.out_length}</p><p class="un-source-note">${n(l.table_count_before)} logical tables × ${l.lut_k} input slots before pruning. Counts are layer totals.</p></div><div class="un-counts"><div class="un-total-line"><strong>${pct(l.fraction_removed)}</strong><span>LUT input slots pruned</span></div><div class="un-count-bar" role="img" aria-label="${n(l.active_inputs)} retained; ${n(l.pruned_inputs)} removed"><span style="width:${100*(1-l.fraction_removed)}%"></span><b style="width:${100*l.fraction_removed}%"></b></div><div class="un-count-labels"><span>${n(l.active_inputs)} retained</span><span>${n(l.pruned_inputs)} removed</span></div><p>${n(l.pruned_inputs)} removed ÷ ${n(l.original_inputs)} original inputs. Mask counts, not physical FPGA pins.</p></div>`;
    root.dataset.layer=id;
    if(focus)host.querySelector(`[data-layer="${id}"]`)?.focus();
  }
  host.addEventListener('click',e=>{const g=e.target.closest('[data-layer]');if(g)select(g.dataset.layer);});
  host.addEventListener('keydown',e=>{const g=e.target.closest('[data-layer]');if(g&&['Enter',' '].includes(e.key)){e.preventDefault();select(g.dataset.layer,true);}});
  select(selected);
})();
