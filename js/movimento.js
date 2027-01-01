/* A rolagem é nativa. Leituras de geometria em lote, escritas só em cenas visíveis. */
(() => {
 const { $, all, settings:s, clamp }=VX;
 const root=document.documentElement, nav=$('.nav'), progress=$('.progress');
 const hero=$('.hero'), copy=$('.heroCopy'), mark=$('.object'), glass=$('.drift');
 const canvas=$('canvas'), ctx=canvas.getContext('2d');
 const story=$('.story'), frames=$('.frames'), chapters=all('.chapter');
 const navLinks=all('#links a').map(link=>[link,$(link.hash)]);
 const process=$('.step-line'), stages=all('.step-line article');
 const sections=all('main section[id]');
 const reels=$('.reels');
 const reveals=all('[data-in]');
 const seen=new IntersectionObserver(entries=>{
   entries.forEach(({target,isIntersecting})=>{
     if(isIntersecting){target.classList.add('in');seen.unobserve(target)}
   })
 }, {threshold:s.entryThreshold,rootMargin:'0px 0px -3%'});
 reveals.forEach(el=>{
   const siblings=all(':scope > [data-in]',el.parentElement);
   el.style.setProperty('--delay',Math.min(siblings.indexOf(el),4)*63+'ms');
   seen.observe(el);
 });
 root.classList.add('ready');
 let scheduled=false,needsSize=true,winH,winW,navH,heroH,near=false,raf=0;
 let width,height,dust=[],px=0,py=0,dx=0,dy=0,t=0,last=0,boost=0,startY=scrollY;
 function seed(){
   if(!ctx || !VX.full)return;
   const dpr=Math.min(s.dprLimit,window.devicePixelRatio||1);
   width=hero.clientWidth;height=hero.clientHeight;
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   let seed=42423;
   const random=()=>((seed=seed*16807%2147483647)/2147483647);
   dust=Array.from({length:Math.min(s.maxParticles,Math.round(width/14))},()=>({
     x:random(),y:random(),z:.22+random()*.84,phase:random()*6.28
   }));
 }
 function resize(){
   winH=innerHeight;winW=root.clientWidth;
   navH=nav.offsetHeight;heroH=hero.offsetHeight;
   VX.pinned=VX.full && winW>=s.minPinWidth && winH>=s.minPinHeight;
   VX.step=Math.round(s.stepHeight*winH);
   story.style.setProperty('--travel',VX.pinned?VX.step*(chapters.length-1)+'px':'0px');
   story.classList.toggle('pin',VX.pinned);
   VX.sequences.forEach(seq=>seq.layout());
   seed();
   needsSize=false;
 }
 const phase=r=>clamp((winH-r.top)/(winH+r.height));
 function render(){
   scheduled=false;
   if(needsSize) resize();
   const y=scrollY, max=Math.max(1,root.scrollHeight-winH);
   const a=story.getBoundingClientRect(), seqRects=VX.sequences.map(seq=>seq.rect());
   const strip=reels.getBoundingClientRect();
   const c=process.getBoundingClientRect();
   const centers=stages.map(el=>c.top+el.offsetTop+24);
   let active='';
   for(const sec of sections)if(sec.getBoundingClientRect().top<winH*.36)active='#'+sec.id;
   nav.classList.toggle('scrolled',y>10);
   progress.style.transform='scaleX('+clamp(y/max)+')';
   for(const [link] of navLinks)link.classList.toggle('selected',link.hash===active);
   VX.sequences.forEach((seq,i)=>seq.render(seqRects[i]));
   if(!VX.full) return;
   if(y<=heroH+40){
     const p=clamp(y/heroH), sm=winW<=720;
     boost=Math.min(1,boost+Math.abs(y-startY)/260);
     mark.style.setProperty('--rise',p*(sm?-22:heroH*.29)+'px');
     mark.style.setProperty('--zoom',1 + p * (sm ? .055 : .22));
     mark.style.setProperty('--turn',(-p*(sm?2:5))+'deg');
     copy.style.setProperty('--slip',(p*heroH*.12)+'px');
     copy.style.opacity=String(1-clamp((p-.19)*1.75));
   }
   startY=y;
   if(VX.pinned){
     const idx=clamp(Math.round((navH-a.top)/VX.step),0,chapters.length-1);
     VX.showChapter(idx);
   }else if(winW<=720 && a.bottom>0 && a.top<winH){
     /* No mobile, os capítulos não ficam presos: a cena acompanha o item que cruza o eixo de leitura. */
     const target=winH*.57;
     let idx=VX.chapter,best=Infinity,found=false;
     chapters.forEach((chapter,i)=>{
       const r=chapter.getBoundingClientRect();
       const center=r.top+r.height*.5;
       const distance=Math.abs(center-target);
       if(r.bottom>navH && r.top<winH && distance<best){best=distance;idx=i;found=true}
     });
     if(found)VX.showChapter(idx);
   }
   if(a.bottom>=0 && a.top<=winH){
     frames.style.setProperty('--bob',(phase(a)-.5)*-34+'px');
   }
   if(strip.top <= winH && strip.bottom >= 0){
     reels.style.setProperty('--reveal', (phase(strip)-.5)*-10+'%');
   }
   if(c.top<=winH && c.bottom>=0){
     const mobile=winW<=720, middle=winH*.58;
     const frac=mobile ? clamp((middle-centers[0])/Math.max(1,centers.at(-1)-centers[0])) : clamp((winH*.91-c.top)/(winH*.46));
     process.style.setProperty('--travelled',frac);
     process.style.setProperty('--length',(centers.at(-1)-centers[0])+'px');
     stages.forEach((el,i)=>el.classList.toggle('lit',mobile?centers[i]<=middle+22:i/3<=frac+.02))
   }
 }
 function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}
 function layout(){needsSize=true;schedule()}
 window.addEventListener('resize',layout,{passive:true});
 window.addEventListener('scroll',schedule,{passive:true});
 new ResizeObserver(schedule).observe(document.body);
 VX.schedule=schedule;
 document.fonts.ready.then(layout);
 // A camada óptica responde ao mouse. As partículas se deslocam em planos distintos.
 hero.addEventListener('pointermove',e=>{
   if(e.pointerType==='touch' || !VX.full)return;
   px=clamp(e.clientX/winW*2-1,-1,1);py=clamp(e.clientY/winH*2-1,-1,1);
 },{passive:true});
 hero.addEventListener('pointerleave',()=>{px=py=0});
 function animate(now){
   raf=0;
   if(!VX.full || !near || document.hidden)return;
   raf=requestAnimationFrame(animate);
   const dt=Math.min(42,now-last);
   if(dt<14)return;
   last=now;t+=dt*.001;
   const gain=1-Math.pow(1-s.pointerGain,dt/16);
   dx+=(px-dx)*gain;dy+=(py-dy)*gain;boost*=.93;
   const lift=Math.sin(t*.97)*3, sway=Math.cos(t*.65)*1.35;
   glass.style.transform='translate3d('+dx*4+'px,'+(lift+dy*4)+'px,0) rotateX('+(-dy*9+sway)+'deg) rotateY('+(dx*12+sway*2)+'deg) rotateZ('+sway+'deg)';
   if(!ctx)return;
   ctx.clearRect(0,0,width,height);
   ctx.strokeStyle='#ff8a3d';ctx.lineCap='round';
   for(const q of dust){
     const x0=(q.x+t*.012*q.z)%1;
     const x=x0*width+dx*35*q.z;
     const y=((q.y+1-(t*.008*q.z)%1)%1)*height+dy*20*q.z;
     const opacity=clamp(Math.sin(q.phase+t*q.z*1.5)*.45+.5);
     ctx.globalAlpha=opacity*q.z*.83*(winW<721?clamp(1.4-y/height*2.3):clamp(x0*2-.54));
     const len=(1+boost*21)*q.z;
     ctx.lineWidth=q.z*1.8;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+len,y-len*.55);ctx.stroke();
   }
 }
 function play(){
   if(raf)cancelAnimationFrame(raf);
   raf=0;
   if(near&&VX.full&&!document.hidden)raf=requestAnimationFrame(animate)
 }
 new IntersectionObserver(([e])=>{near=e.isIntersecting;play()}).observe(hero);
 const suspend=new IntersectionObserver(entries=>{
   for(const e of entries)e.target.classList.toggle('paused',!e.isIntersecting);
 },{rootMargin:'160px'});
 all('.net,.ticker,.frames,.package').forEach(el=>suspend.observe(el));
 document.addEventListener('visibilitychange',play);
 window.addEventListener('vx-motion',()=>{
   if(!VX.full){
     for(const el of [mark,copy,glass,frames]) el.removeAttribute('style');
     ctx?.clearRect(0,0,width,height);
   }
   layout();play();
 });
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
   for(const el of all('.post,.step-line article,.frames,.payment')){
     el.addEventListener('pointermove',e=>{
       if(!VX.full || e.pointerType==='touch')return;
       const r=el.getBoundingClientRect();
       el.style.setProperty('--rx',((e.clientY-r.top)/r.height-.5)*-10+'deg');
       el.style.setProperty('--ry',((e.clientX-r.left)/r.width-.5)*13+'deg');
     },{passive:true});
     el.onpointerleave=()=>{el.style.removeProperty('--rx');el.style.removeProperty('--ry')}
   }
 }
 render();
})();
