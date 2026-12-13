(() => {
 const root=document.getElementById('lutAddress');if(!root)return;
 let address=45;
 const bits=root.querySelector('.lp-bits'),grid=root.querySelector('.lp-grid');
 bits.innerHTML=Array.from({length:6},(_,i)=>`<div><span>bit ${5-i}</span><button type="button" data-bit="${5-i}" aria-label="Toggle address bit ${5-i}"></button></div>`).join('');
 grid.innerHTML=Array.from({length:64},(_,i)=>`<span data-address="${i}">${i}</span>`).join('');
 function draw(){
  for(const b of bits.querySelectorAll('button')){const on=Boolean(address&(1<<Number(b.dataset.bit)));b.textContent=on?'1':'0';b.setAttribute('aria-pressed',String(on));}
  for(const cell of grid.children)cell.classList.toggle('is-selected',Number(cell.dataset.address)===address);
  root.querySelector('.lp-address').textContent=address.toString(2).padStart(6,'0')+'₂ = address '+address;
  root.querySelector('.lp-value').textContent='T['+address+']';root.dataset.address=String(address);
 }
 bits.addEventListener('click',e=>{const b=e.target.closest('button[data-bit]');if(!b)return;address^=1<<Number(b.dataset.bit);draw();});draw();
})();
