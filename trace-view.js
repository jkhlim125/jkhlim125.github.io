(() => {
  const frames = window.RECORDED_TRACE;
  const grid = document.getElementById('peGrid');
  const slider = document.getElementById('traceCycle');
  if (!frames?.length || !grid || !slider) return;
  const traceTable = document.getElementById('traceTable');
  const traceCells = traceTable ? Array.from(traceTable.querySelectorAll('td')) : [];
  const cells = Array.from({length: 16}, (_, i) => {
    const cell = document.createElement('div'); cell.className = 'pe';
    const label = document.createElement('small'); label.textContent = `${Math.floor(i / 4)}, ${i % 4}`;
    const value = document.createElement('strong'); cell.append(label, value); grid.append(cell);
    return {cell, value};
  });
  const states = ['Idle', 'Load', 'Stream', 'Drain', 'Collect', 'Done'];
  slider.max = frames.length - 1;
  function render() {
    const index = Number(slider.value), frame = frames[index];
    document.getElementById('traceLabel').textContent = `${index + 1} / ${frames.length}`;
    const activeCount = frame.mask.toString(2).replace(/0/g, '').length;
    document.getElementById('traceState').textContent = `Recorded cycle ${frame.cycle} · ${states[frame.state]} · ${activeCount} of 16 processing elements active`;
    slider.setAttribute('aria-valuetext', `Sample ${index + 1}, cycle ${frame.cycle}, ${states[frame.state]}`);
    cells.forEach(({cell,value},i) => {
      const active = Boolean(frame.mask & (1 << i));
      cell.classList.toggle('active',active); value.textContent = frame.sums[i];
      cell.setAttribute('aria-label', `PE ${Math.floor(i/4)}, ${i%4}: partial sum ${frame.sums[i]}, ${active?'MAC active':'no MAC'}`);
      if (traceCells[i]) traceCells[i].textContent = `${frame.sums[i]} (${active ? 'MAC active' : 'inactive'})`;
    });
    document.getElementById('traceNext').disabled = index === frames.length - 1;
  }
  slider.addEventListener('input',render);
  document.getElementById('traceNext').addEventListener('click',() => {slider.value = Math.min(Number(slider.value)+1,frames.length-1); slider.dispatchEvent(new Event('input'));});
  slider.value = Math.min(5,frames.length-1); render();
})();
