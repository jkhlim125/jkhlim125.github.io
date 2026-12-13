// Class-0 table and weights from rtl/class_scoring_neuron{,_mac}.v.
// A combinational explanation of the scoring rules; not a pipeline simulation.
(() => {
  const root = document.getElementById('conceptLutmac');
  if (!root || !window.FIG) return;
  const {el, text, C} = window.FIG;
  const table = [3,2,1,0,0,0,0,0,1,2,3,2,1,1,2,3];
  const weights = [1,2,1,0]; // b0, b1, b2, b3
  let address = 5;
  const buttons = root.querySelector('.scoring-bits');
  const plot = root.querySelector('.fig-plot');
  const readout = root.querySelector('.scoring-readout');
  plot.classList.add('scoring-panels');
  const hosts = ['Read a stored score','Compute a weighted score'].map((title) => {
    const panel = document.createElement('section');
    const heading = document.createElement('h3'); heading.textContent = title;
    panel.append(heading); plot.append(panel); return panel;
  });
  const controls = [3,2,1,0].map((bit) => {
    const button = document.createElement('button'); button.type = 'button';
    button.addEventListener('click', () => { address ^= 1 << bit; draw(); });
    buttons.append(button); return {button,bit};
  });
  function svg(host, label) {
    host.querySelector('svg')?.remove();
    return el('svg',{viewBox:'0 0 300 330',class:'scoring-svg',role:'img','aria-label':label},host);
  }
  function draw() {
    const bits = weights.map((_,i) => (address >> i) & 1);
    const products = weights.map((weight,i) => weight * bits[i]);
    const sum = Math.min(7,products.reduce((a,b) => a+b,0));
    const binary = address.toString(2).padStart(4,'0');
    controls.forEach(({button,bit}) => {
      const on = Boolean(address & (1 << bit));
      button.textContent = `${on ? 1 : 0}`;
      button.setAttribute('aria-pressed',String(on));
      button.setAttribute('aria-label',`Input bit ${bit}: ${on ? 1 : 0}. Toggle bit.`);
    });
    const left = svg(hosts[0],`Class 0 lookup: address ${binary}, stored score ${table[address]}.`);
    text(left,10,22,'16 addresses · class 0',{'font-size':13,fill:C.muted});
    table.forEach((score,i) => {
      const x=10+(i%4)*71,y=44+Math.floor(i/4)*54,on=i===address;
      el('rect',{x,y,width:65,height:48,rx:3,fill:'#ffffff',stroke:on?C.blue:C.line,'stroke-width':on?2.5:1},left);
      text(left,x+7,y+14,i.toString(2).padStart(4,'0'),{'font-size':10,fill:on?C.blue:C.muted});
      text(left,x+46,y+36,score,{'font-size':23,'text-anchor':'middle',fill:on?C.blue:C.ink,'font-weight':on?600:400});
      if(on) el('circle',{cx:x+12,cy:y+32,r:4,fill:C.blue},left);
    });
    text(left,10,294,`score = ${table[address]}`,{'font-size':25,fill:C.blue,'font-weight':500});
    text(left,10,318,`Input ${binary} selects the outlined entry.`,{'font-size':12,fill:C.muted});
    const right=svg(hosts[1],`Class 0 weighted sum: ${products.join(' + ')} = ${sum}.`);
    text(right,10,22,'4 input bits · fixed weights · class 0',{'font-size':13,fill:C.muted});
    weights.forEach((weight,i) => {
      const y=73+i*51,on=bits[i]===1;
      text(right,10,y,`b${i}`,{'font-size':12,fill:C.muted});
      text(right,39,y,`${bits[i]} × ${weight}`,{'font-size':21,fill:on?C.ink:C.muted});
      text(right,111,y,'=',{'font-size':18,fill:C.muted});
      el('rect',{x:143,y:y-23,width:105,height:30,rx:2,fill:C.canvas},right);
      if(products[i]) el('rect',{x:143,y:y-23,width:products[i]*46,height:30,rx:2,fill:C.blue},right);
      text(right,277,y,products[i],{'font-size':21,'text-anchor':'end',fill:on?C.blue:C.muted});
    });
    el('line',{x1:10,y1:250,x2:284,y2:250,stroke:C.line},right);
    text(right,10,294,`score = ${sum}`,{'font-size':25,fill:C.blue,'font-weight':500});
    text(right,10,318,`${products.join(' + ')} = ${sum}`,{'font-size':14,fill:C.muted});
    root.dataset.address=String(address);root.dataset.lutScore=String(table[address]);root.dataset.macScore=String(sum);
    readout.textContent=`Input ${binary} (address ${address}). Stored class-0 score: ${table[address]}. Weighted class-0 score: ${sum}.`;
  }
  draw();
})();
