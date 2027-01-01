/* Navegação, coleções e contato. Scripts clássicos para funcionar também em file://. */
(() => {
 const { $, all, settings, pad } = VX;
 const html = document.documentElement;
 // Modo cinematográfico permanente: não desativar animações por preferência do sistema.
 function motion(){
   VX.full=true;
   html.classList.remove('still');
   window.dispatchEvent(new Event('vx-motion'));
 }
 motion();

 const menu=$('#menu');
 function toggleMenu(show=false){
   document.body.classList.toggle('menu-open',show);
   menu.setAttribute('aria-expanded',show);
   menu.setAttribute('aria-label',show?'Fechar menu':'Abrir menu');
 }
 menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
 document.addEventListener('click',e=>{
   if(!e.target.closest('#menu') && (e.target.closest('a') || !e.target.closest('#links'))) toggleMenu()
 });
 document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu()});
 matchMedia('(max-width:900px)').addEventListener('change',()=>toggleMenu());
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape' && document.body.classList.contains('menu-open')){toggleMenu();menu.focus()}
 });
 // Gestos horizontais sem interferência na rolagem vertical.
 function swipe(el,move){
   let start;
   el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
   el.addEventListener('touchend',e=>{
     if(!start)return;
     let dx=e.changedTouches[0].clientX-start.clientX, dy=e.changedTouches[0].clientY-start.clientY;
     if(Math.abs(dx)>settings.swipeDistance && Math.abs(dx)>Math.abs(dy)*1.5) move(dx>0?-1:1);
     start=null;
   },{passive:true});
 }
 function keys(el,move){
   el.addEventListener('keydown',e=>{
     if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
     e.preventDefault();move(e.key==='ArrowRight'?1:-1);
   })
 }
 function showScene(arr,idx){
   arr.forEach((el,i)=>el.classList.toggle('on',i===idx))
 }
 function select(arr,idx){
   arr.forEach((el,i)=>el.setAttribute('aria-pressed',idx===i))
 }
 const scenes=all('.scene'),chapters=all('.chapter');
 VX.chapter=0;
 VX.showChapter=i=>{
   if(VX.chapter===i)return;
   VX.chapter=i;
   showScene(scenes,i);select(chapters,i);
   $('.counter span').textContent=pad(i+1)
 };
 function goToChapter(i){
   VX.showChapter(i);
   if(VX.pinned){
     const top=window.scrollY+$('.story').getBoundingClientRect().top-$('.nav').offsetHeight;
     window.scrollTo({top:top+i*VX.step,behavior:'instant'});
   }else if($('.frames').getBoundingClientRect().bottom < innerHeight*.3 || $('.frames').getBoundingClientRect().top > innerHeight*.52){
     $('.frames').scrollIntoView({block:'start'})
   }
 }
 chapters.forEach((b,i)=>b.onclick=()=>goToChapter(i));
 swipe($('.frames'),d=>goToChapter((VX.chapter+d+scenes.length)%scenes.length));
 Object.assign(VX,{swipe,keys,showScene,select,goToChapter});
 // Galeria horizontal, teclado e janela ampliada.
 const viewer=$('#viewer'), reels=$('.reels'), posts=all('.post');
 let artIndex=0;
 function displayArt(n){
   artIndex=(n+posts.length)%posts.length;
   const art=$('.art',posts[artIndex]).cloneNode(true);
   $('img',art).loading='eager';
   $('.big').replaceChildren(art);
   $('.viewfoot span').textContent=pad(artIndex+1)+' / '+posts.length;
 }
 const moveArt=d=>displayArt(artIndex+d);
 posts.forEach((b,i)=>b.onclick=()=>{displayArt(i);viewer.showModal()});
 swipe(viewer,moveArt);keys(viewer,moveArt);
 all('[data-view]').forEach(b=>b.onclick=()=>moveArt(+b.dataset.view));
 let gap=0,count=0;
 const pos=()=>Math.round(reels.scrollLeft/gap);
 function countArts(){
   const first=pos();
   $('.post-count').textContent=pad(first+1)+' – '+pad(Math.min(posts.length,first+count));
 }
 new ResizeObserver(()=>{
   gap=posts[1].offsetLeft-posts[0].offsetLeft;
   count=Math.round(reels.clientWidth/gap);
   countArts();
 }).observe(reels);
 reels.addEventListener('scroll',countArts,{passive:true});
 all('[data-reel]').forEach(b=>b.onclick=()=>{
   const i=pos(),limit=posts.length-count,d=+b.dataset.reel;
   const next=d<0 && i===0 ? limit : d>0 && i>=limit ? 0 : VX.clamp(i+d*count,0,limit);
   reels.scrollTo({left:posts[next].offsetLeft-posts[0].offsetLeft,behavior:VX.full?'smooth':'instant'});
 });

 all('dialog').forEach(d=>{
   $('.close',d).onclick=()=>d.close();
   d.addEventListener('click',e=>{if(e.target===d)d.close()})
 });
 const send=$('#send'), original=send.href;
 function diagnosis(){
   const chosen=all('.checklist :checked').map(el=>el.closest('label').textContent.trim());
   $('output').textContent=chosen.length+' de 5 sinais';
   send.href=original+(chosen.length?encodeURIComponent('\nPercebi estes problemas:\n• '+chosen.join('\n• ')):'');
 }
 $('.checklist').addEventListener('change',diagnosis);
 window.addEventListener('pageshow',diagnosis);
 function route(){
   const id=location.hash.slice(1);
   const alias={'now-in-beta':'topo',investimento:'oferta',depoimentos:'projetos'};
   const index=chapters.findIndex(b=>b.id===id);
   if(index>=0) goToChapter(index);
   if(alias[id]) document.getElementById(alias[id]).scrollIntoView();
   if(id==='performance') VX.sequences[1].go(4);
 }
 all('.node').forEach(a=>a.onclick=e=>{
   const id=a.hash.slice(1), i=chapters.findIndex(b=>b.id===id);
   if(i<0 && id!=='performance')return;
   e.preventDefault();
   const story=i>=0;
   if(story)VX.showChapter(i);
   const section=$(story?'#pacote':'#servicos');
   let y=window.scrollY+section.getBoundingClientRect().top-$('.nav').offsetHeight;
   if(story && VX.pinned)y+=VX.step*i;
   if(!story){VX.sequences[1].go(4,true);return}
   window.scrollTo({top:y,behavior:VX.full?'smooth':'instant'});
 });
 window.addEventListener('load',route);window.addEventListener('hashchange',route);
})();
