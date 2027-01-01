/* Superfície de luz. Fios paramétricos em camadas, sem texturas externas. */
(() => {
 const canvas=VX.$('.silk'), ctx=canvas.getContext('2d');
 if(!ctx)return;
 const {sin,cos,PI}=Math;
 let w=1,h=1,active=false,frame=0,clock=0,previous=0,glow,thread;
 function fit(){
   const ratio=Math.min(1.5,devicePixelRatio||1);
   w=canvas.clientWidth; h=canvas.clientHeight;
   canvas.width=Math.round(w*ratio); canvas.height=Math.round(h*ratio);
   ctx.setTransform(ratio,0,0,ratio,0,0);
   glow=ctx.createLinearGradient(0,0,w,0);
   thread=ctx.createLinearGradient(0,0,w,0);
   for(const [k,c] of [[0,'#ff7218'],[.18,'#ff4104'],[.53,'#ff4a0b'],[.77,'#ff3c00'],[1,'#ff831f']])glow.addColorStop(k,c);
   for(const [k,c] of [[0,'#ff9e53'],[.26,'#ff5b17'],[.5,'#ff6723'],[.82,'#ff5310'],[1,'#ffbd76']])thread.addColorStop(k,c);
   draw();
 }
 function draw(){
   const time=clock, narrow=w<720, N=narrow?29:49, nodes=narrow?76:116;
   const scroll=VX.full?(innerHeight*.55-canvas.getBoundingClientRect().top-h/2)/(h+innerHeight):0;
   const x=new Float32Array(nodes+1), base=new Float32Array(nodes+1), spread=new Float32Array(nodes+1);
   const depth=new Float32Array(nodes+1);
   ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';ctx.lineJoin='round';
   for(let j=0;j<=nodes;j++){
     const a=j/nodes, edge=Math.abs(a-.5)*2, turn=time*.57+a*PI*2;
     x[j]=a*w;
     const curve=narrow ? .837-.13*edge**4 : .838-.42*edge**2.2;
     base[j]=h*(curve+.041*sin(turn+scroll*3)+.026*cos(2*turn+a*2)+.05*scroll);
     spread[j]=h*(.044+.138*edge**2)*sin(2.55*PI*a+time*.38+scroll*1.8);
     depth[j]=h*(.042+.056*edge**3)*cos(a*PI*3.4-time*.41);
   }
   const y=(j,k)=>base[j]+spread[j]*k+depth[j]*sin(k*2.22+time*.57+j/nodes*3.2);
   function path(k){
     ctx.beginPath();
     for(let j=0;j<=nodes;j++)ctx.lineTo(x[j],y(j,k));
     ctx.stroke();
   }
   ctx.strokeStyle=glow;
   for(let i=1;i<=9;i++){
     ctx.globalAlpha=.009+.024*(1-i/10);ctx.lineWidth=i*h*.016;
     path(.16);
   }
   ctx.strokeStyle=thread;
   for(let i=0;i<N;i++){
     let k=(i/(N-1)-.5)*2, high=(.5+.5*cos(5*k+time*.63))**4;
     ctx.globalAlpha=(.22+.34*high)*(1-.85*Math.abs(k)**3);
     ctx.lineWidth=(i%7===0?1.36:.72)+high*.21;
     path(k);
   }
   ctx.fillStyle='#ffd19b';
   for(let i=0;i<(narrow?18:43);i++){
     const a=(i*.618+time*(.018+i%6*.006))%1,j=Math.round(a*nodes);
     const k=sin(i*56.1), low=sin(.93*time+i*12.51);
     ctx.globalAlpha=.25+.44*(.5+.5*low);
     ctx.beginPath();ctx.arc(x[j],y(j,k)+(i%3===0?0:low*45),.45+(i%5)*.23,0,PI*2);ctx.fill();
   }
   ctx.globalAlpha=1;
 }
 function run(now){
   frame=0;
   if(!active || document.hidden || !VX.full)return;
   if(now-previous>=32){clock+=Math.min(60,now-previous)/1000;previous=now;draw()}
   frame=requestAnimationFrame(run);
 }
 function toggle(){
   cancelAnimationFrame(frame);
   if(active && VX.full && !document.hidden)frame=requestAnimationFrame(run);
   else if(active)draw();
 }
 new ResizeObserver(fit).observe(canvas);
 new IntersectionObserver(([entry])=>{active=entry.isIntersecting;toggle()}).observe(canvas);
 document.addEventListener('visibilitychange',toggle);
 window.addEventListener('vx-motion',toggle);
})();
