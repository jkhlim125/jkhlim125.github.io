// Register boundaries reconstructed from the current RTL, not a cycle simulation.
(() => {
  const host = document.getElementById('pipelineRegisters');
  if (!host) return;
  const ink='#272727', color='#5665A5', muted='#666';
  const descriptions = {
    shared:'Both paths first register the 32-bit input, then register eight 3-bit LUT features. Four scoring neurons consume pairs of features, compressed to four input bits each.',
    lut:'The LUT neuron is combinational: its case table drives the shared top-level score register. At address 1011, its class-0 score is 2.',
    mac:'The MAC neuron registers four products, then registers their saturated sum. The top module registers the neuron score again. For 1011, class-0 products are 1, 2, 0, 0 and the sum is 3.',
    valid:'The recorded output-valid offsets are 4 and 5 cycles. Current source adds two MAC data-register boundaries but only one extra valid delay. A result-alignment test is required before treating those offsets as classification latency.'
  };
  const text=(x,y,s,size=17,fill=ink)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${s}</text>`;
  const reg=(x,y,label)=>`<rect x="${x}" y="${y}" width="20" height="58" fill="${color}"/>${text(x+30,y+85,label,17)}`;
  const wire=(d)=>`<path d="${d}" fill="none" stroke="${ink}"/>`;
  let body='<g data-register-group="shared">'+text(34,42,'Shared input and feature registers',21)+wire('M34 96H1040')+reg(64,67,'input')+reg(250,67,'features');
  body+='</g><g data-register-group="lut">'+text(34,190,'LUT',23,color)+wire('M111 222H1040')+`<rect x="150" y="192" width="205" height="60" fill="#f1f2f7"/>`+text(172,230,'1011 → table → 2',21)+reg(790,193,'score bank')+reg(1015,193,'output');
  body+='</g><g data-register-group="mac">'+text(34,330,'MAC',23,color)+wire('M111 363H1040')+`<rect x="150" y="326" width="168" height="72" fill="#f1f2f7"/>`+text(165,351,'1×1, 1×2',20)+text(165,381,'0×1, 1×0',20)+'<g class="pipeline-extra-stage">'+reg(355,334,'products')+'</g>';
  body+=`<circle cx="535" cy="363" r="25" fill="white" stroke="${color}"/>`+text(525,372,'+',29,color)+'<g class="pipeline-extra-stage">'+reg(600,334,'neuron score')+'</g>'+reg(790,334,'score bank')+reg(1015,334,'output');
  body+='</g>'+text(34,449,'Filled bars are clocked registers. Shaded areas show class-0 arithmetic for input 1011.',17,muted);
  host.innerHTML=`<div class="pipeline-register-controls" role="group" aria-label="Inspect RTL structure">${[['shared','Shared stages'],['lut','LUT scoring'],['mac','MAC scoring'],['valid','Data and valid']].map(([k,v])=>`<button type="button" data-pipeline-part="${k}" aria-pressed="${k==='mac'}">${v}</button>`).join('')}</div><div class="pipeline-register-scroll" tabindex="0" role="region" aria-label="RTL register structure; scroll horizontally on narrow screens"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1160 475" class="pipeline-register-svg" role="img" aria-label="Shared input and feature registers; LUT has combinational scoring before score-bank and output registers; MAC adds product and neuron-score registers"><style>.pipeline-register-svg text{font-family:Helvetica,Arial,sans-serif}.pipeline-register-svg path,.pipeline-register-svg rect,.pipeline-register-svg circle{stroke-width:2.5;vector-effect:non-scaling-stroke;stroke-linejoin:round;stroke-linecap:round}</style><rect width="1160" height="475" fill="white"/>${body}</svg></div><p class="pipeline-register-note" role="status">${descriptions.mac}</p>`;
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
