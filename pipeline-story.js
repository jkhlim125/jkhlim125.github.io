// Register boundaries reconstructed from the current RTL, not a cycle simulation.
(() => {
  const host = document.getElementById('pipelineRegisters');
  if (!host) return;
  const ink='#0c0d12', color='#2b2c33', muted='#666666';
  const descriptions = {
    shared:'Both paths first register the 32-bit input, then register eight 3-bit LUT features. Four scoring neurons consume pairs of features, compressed to four input bits each.',
    lut:'The LUT neuron is combinational: its case table drives the shared top-level score register. At address 1011, its class-0 score is 2.',
    mac:'The MAC neuron registers four products, then registers their saturated sum. The top module registers the neuron score again. For 1011, class-0 products are 1, 2, 0, 0 and the sum is 3.',
    valid:'The recorded output-valid offsets are 4 and 5 cycles. Current source adds two MAC data-register boundaries but only one extra valid delay. A result-alignment test is required before treating those offsets as classification latency.'
  };
  // Block diagram from rtl/inference_top.v and inference_top_mac.v: registers are flip-flop boxes with a clock wedge,
  // combinational logic is an open block. Example values are class 0 for scoring input 1011.
  const text=(x,y,s,size=16,fill=ink,anchor='start',weight=400)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${anchor}" font-weight="${weight}">${s}</text>`;
  const wire=(d,arrow=true)=>`<path d="${d}" fill="none" stroke="${ink}"${arrow?' marker-end="url(#pr-ar)"':''}/>`;
  const ff=(x,cy,h=64,w=24)=>`<rect x="${x}" y="${cy-h/2}" width="${w}" height="${h}" fill="${color}" stroke="${color}"/><path d="M${x} ${cy+h/2-16}L${x+9} ${cy+h/2-10}L${x} ${cy+h/2-4}" fill="none" stroke="#ffffff"/>`;
  const reg=(x,cy,label,above=false)=>ff(x,cy)+text(x+12,above?cy-44:cy+56,label,15,ink,'middle',500);
  const block=(x,cy,w,title,sub)=>`<rect x="${x}" y="${cy-36}" width="${w}" height="72" fill="#ffffff" stroke="${ink}"/>`+text(x+w/2,cy-4,title,16,ink,'middle',500)+text(x+w/2,cy+20,sub,14,muted,'middle');
  const L=150, M=330, V=470;
  let body='<defs><marker id="pr-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#0c0d12"/></marker></defs>';
  // shared: input register, eight 4-bit -> 3-bit feature LUTs, feature register, then the fork to both scoring paths
  body+='<g data-register-group="shared">'+text(20,234,'in_bits',15,muted)+text(20,252,'32 b',14,muted)+wire('M76 240H98')+reg(100,240,'input')
    +wire('M124 240H156')+block(158,240,150,'8 feature LUTs','4 b → 3 b each')+wire('M308 240H334')+reg(336,240,'features')
    +wire(`M360 240H384V${L}H408`)+wire(`M384 240V${M}H408`)+`<circle cx="384" cy="240" r="4" fill="${ink}"/>`+'</g>';
  // LUT path: combinational case table, then the shared score-bank, aggregate/argmax and class registers
  body+='<g data-register-group="lut">'+text(410,L-52,'LUT',18,ink,'start',600)
    +block(410,L,200,'4 scoring LUTs','case table · 1011 → 2')+wire(`M610 ${L}H798`)+reg(800,L,'score bank')
    +wire(`M824 ${L}H858`)+block(860,L,140,'Σ + argmax','sum per class')+wire(`M1000 ${L}H1028`)+reg(1030,L,'class_out')+wire(`M1054 ${L}H1100`)+text(1106,L+5,'class',15,muted)+'</g>';
  // MAC path: products registered, summed and saturated, neuron score registered, then the same score bank onward
  body+='<g data-register-group="mac">'+text(410,M-52,'MAC',18,ink,'start',600)
    +block(410,M,120,'bit × weight','1, 2, 0, 0')+wire(`M530 ${M}H556`)+'<g class="pipeline-extra-stage">'+reg(558,M,'products',true)+'</g>'
    +wire(`M582 ${M}H606`)+block(608,M,120,'Σ, saturate','= 3')+wire(`M728 ${M}H744`)+'<g class="pipeline-extra-stage">'+reg(746,M,'neuron score',true)+'</g>'
    +wire(`M770 ${M}H798`)+reg(800,M,'score bank')+wire(`M824 ${M}H858`)+block(860,M,140,'Σ + argmax','sum per class')+wire(`M1000 ${M}H1028`)+reg(1030,M,'class_out')+wire(`M1054 ${M}H1100`)+text(1106,M+5,'class',15,muted)+'</g>';
  // valid chain: one flop per stage; MAC adds only valid_s2_d although its data path gains two registers
  const vff=(x,label,dashed=false)=>`<rect x="${x}" y="${V-16}" width="24" height="32" fill="${dashed?'#ffffff':color}" stroke="${color}"${dashed?' stroke-dasharray="4 3"':''}/>`+text(x+12,V+38,label,14,muted,'middle');
  body+='<g data-register-group="valid">'+text(20,V+5,'in_valid',15,muted)+wire(`M90 ${V}H1100`,true)+vff(100,'valid_s1')+vff(336,'valid_s2')+vff(652,'valid_s2_d (MAC)',true)+vff(800,'valid_s3')+vff(1030,'out_valid')
    +text(652+12,V-30,'+1 valid delay vs +2 MAC data registers',14,ink,'middle',500)+'</g>';
  host.innerHTML=`<div class="pipeline-register-controls" role="group" aria-label="Inspect RTL structure">${[['shared','Shared stages'],['lut','LUT scoring'],['mac','MAC scoring'],['valid','Data and valid']].map(([k,v])=>`<button type="button" data-pipeline-part="${k}" aria-pressed="${k==='mac'}">${v}</button>`).join('')}</div><div class="pipeline-register-scroll" tabindex="0" role="region" aria-label="RTL register structure; scroll horizontally on narrow screens"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 78 1160 452" class="pipeline-register-svg" role="img" aria-label="Block diagram from the RTL: shared input register, eight feature LUTs and feature register; LUT path has a combinational scoring table before score-bank, aggregate and class registers; MAC path adds product and neuron-score registers; the valid chain adds one delay for MAC"><style>.pipeline-register-svg text{font-family:Helvetica,Arial,sans-serif}.pipeline-register-svg path,.pipeline-register-svg rect,.pipeline-register-svg circle{stroke-width:2;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}</style><rect width="1160" height="530" fill="#ffffff"/>${body}</svg></div><p class="pipeline-register-note" role="status">${descriptions.mac}</p>`;
  const selectPart=part=>{
    host.dataset.selectedPart=part;
    host.querySelectorAll('[data-pipeline-part]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.pipelinePart===part)));
    host.querySelectorAll('[data-register-group]').forEach(group=>{
      group.setAttribute('opacity',part==='valid'||group.dataset.registerGroup===part?'1':'0.18');
    });
    host.querySelector('svg').setAttribute('aria-label',{
      shared:'Selected: shared input and feature registers',
      lut:'Selected: combinational LUT scoring followed by score-bank and output registers',
      mac:'Selected: MAC products, neuron-score, score-bank and output registers',
      valid:'Selected: two extra MAC data-register boundaries; the source adds only one extra valid delay'
    }[part]);
    host.querySelector('.pipeline-register-note').textContent=descriptions[part];
  };
  selectPart('mac');
  host.addEventListener('click',event=>{
    const button=event.target.closest('[data-pipeline-part]'); if (!button) return;
    selectPart(button.dataset.pipelinePart);
  });
})();
