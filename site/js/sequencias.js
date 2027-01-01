/* Sincronização das duas galerias. A posição real da seção dirige imagem, texto,
   progresso e botão. Nenhum bloqueio de wheel, touch ou navegação por teclado. */
(() => {
 const { $,all,clamp,settings,keys,swipe,showScene,select } = VX;
 function createSequence(section, fraction){
   const screen=$('.screen',section), deck=$('.slide-deck',section);
   const slides=all('.slide',deck), list=all('.rail button',section);
   const status=$('.sr',section);
   let current=0, step=0, sticky=0, distance=0;
   const max=slides.length-1;
   function layout(){
     // O desenho interno não depende da altura reservada para a rolagem.
     const height=screen.offsetHeight, nav=$('.nav').offsetHeight;
     sticky=Math.min(nav,innerHeight-height);
     step=VX.full? Math.max(180,Math.round(Math.min(innerHeight,height+nav)*fraction)):0;
     distance=step*max;
     section.style.setProperty('--lock',sticky+'px');
     section.style.setProperty('--extra',distance+'px');
   }
   function set(index){
     if(index===current)return;
     const lostFocus=slides[current].contains(document.activeElement);
     section.classList.toggle('backwards',index<current);
     current=index;
     showScene(slides,index);select(list,index);
     slides.forEach((el,i)=>{el.inert=i!==index});
     status.textContent=$('h3',slides[index]).textContent+', '+(index+1)+' de '+slides.length;
     if(lostFocus)deck.focus({preventScroll:true});
   }
   function rect(){return section.getBoundingClientRect()}
   function render(bounds){
     if(!step||bounds.bottom<0||bounds.top>innerHeight)return;
     const offset=sticky-bounds.top;
     const t=clamp(offset/step,0,max);
     const index=Math.round(t);
     set(index);
     const move=(t-index)*2;
     deck.style.setProperty('--pan',(-move*3.1)+'%');
     section.style.setProperty('--pct',clamp((offset+step*.5)/(distance+step)));
   }
   function go(n,smooth=false){
     const next=(n+slides.length)%slides.length;
     if(!step){
       set(next);
       if(smooth) section.scrollIntoView({block:'start',behavior:'instant'});
       return;
     }
     const dest=window.scrollY+rect().top-sticky+next*step;
     if(!smooth)set(next);
     window.scrollTo({top:dest,behavior:smooth?'smooth':'instant'});
   }
   const move=d=>go(current+d);
   list.forEach((el,i)=>el.onclick=()=>go(i));
   all('[data-project]',section).forEach(el=>el.onclick=()=>move(+el.dataset.project));
   swipe(deck,move);keys(deck,move);
   all('.rail',section).forEach(el=>keys(el,d=>{
     move(d);
     list[current].focus({preventScroll:true});
   }));
   return {layout,rect,render,go};
 }
 VX.sequences=[createSequence($('#projetos'),settings.projectStep),createSequence($('#servicos'),settings.serviceStep)];
})();
