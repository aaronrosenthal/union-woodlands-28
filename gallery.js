'use strict';
const el = selector => document.querySelector(selector);
const pad = n => String(n).padStart(2,'0');
const categories = item => [item.group,item.also].filter(Boolean).join(' & ');
const dialog = el('dialog');
let visible = collection;
let cursor = 0;
function show(n) {
  cursor = (n+visible.length)%visible.length;
  const current = visible[cursor];
  el('#area').textContent = categories(current)+'  /  '+current.room;
  el('#title').textContent = current.title;
  el('#caption').textContent = current.caption;
  el('#legend').textContent = current.room+' · '+current.title;
  el('#scope').textContent = current.caption;
  document.querySelectorAll('.count').forEach(c=>c.textContent=pad(cursor+1)+'  /  '+pad(visible.length));
  for (const image of [el('#photo'),el('#full')]) {
    image.src = current.file+'.jpg?v=37';
    image.alt = current.title+'. '+current.caption;
  }
}
function openPhoto(i){
  show(i);
  dialog.showModal();
}
function filter(group){
  visible=group==='All'?collection:collection.filter(p=>p.group===group || p.also===group);
  document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===group)));
  el('#grid').replaceChildren(...visible.map((item,i)=>{
    const button=document.createElement('button');
    button.className='card';
    const thumb = new Image();
    thumb.loading='lazy';
    thumb.alt='';
    thumb.width=600;
    thumb.height=400;
    thumb.src=item.file+'-sm.jpg?v=37';
    const meta=document.createElement('span');
    meta.className='meta';
    meta.textContent=item.room+'   /   '+categories(item);
    const name=document.createElement('span');
    name.className='name';
    name.textContent=item.title;
    const caption=document.createElement('span');
    caption.className='summary';
    caption.textContent=item.caption;
    button.append(thumb,meta,name,caption);
    button.onclick=()=>openPhoto(i);
    return button;
  }));
  show(0);
}
for (const group of ['All',...new Set(collection.map(i=>i.group))]) {
  const button=document.createElement('button');
  button.textContent=group;
  button.onclick=()=>filter(group);
  el('nav').append(button);
}
el('#stage').onclick=()=>openPhoto(cursor);
el('#close').onclick=()=>dialog.close();
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>show(cursor-1));
document.querySelectorAll('.next').forEach(b=>b.onclick=()=>show(cursor+1));
document.addEventListener('keydown',e=>{
  if (e.metaKey||e.ctrlKey||e.altKey) return;
  if (!dialog.open && el('#stage').getBoundingClientRect().bottom<0) return;
  if (e.key==='ArrowRight') show(cursor+1);
  if (e.key==='ArrowLeft') show(cursor-1);
});
let start;
el('#full').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
el('#full').addEventListener('touchend',e=>{
  if(!start || e.touches.length) return;
  const dx=e.changedTouches[0].clientX-start.clientX;
  const dy=e.changedTouches[0].clientY-start.clientY;
  if(Math.abs(dx)>Math.max(55,1.6*Math.abs(dy))) show(cursor+(dx<0?1:-1));
  start=null;
},{passive:true});
filter('All');
