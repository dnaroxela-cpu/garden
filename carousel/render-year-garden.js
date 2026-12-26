// Підсумки року, слайд «цифровий сад»: справжня мапа саду (docs/index.html#map) на виліт, 1080×1350.
// Вибір теми → перетягування вузлів → наведення на нотатку → уся мапа.
// node carousel/render-year-garden.js <тека для кадрів>; далі ffmpeg (див. CLAUDE.md) → out/year/garden.mp4
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const OUT=process.argv[2]||path.join(__dirname,'frames'), FPS=30, TAG='awe', NOTE='про-красу-та-мораль';
fs.mkdirSync(OUT,{recursive:true});
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2, lerp=(a,b,t)=>a+(b-a)*t;
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:432,height:540},deviceScaleFactor:2.5});
  await p.clock.install();
  await p.addInitScript(t=>{localStorage.setItem('theme',t);localStorage.setItem('theme-mode',t)},process.env.THEME||'dark');   // темна тема сайту; THEME=light — світла
  await p.goto('file://'+path.join(__dirname,'..','docs','index.html')+'#map');
  await p.addStyleTag({content:`header,.bar,.maptools>*:not(:has(#m-ftbtn)),.map-note,#m-zin,#m-zout,#m-reset,#m-motion{display:none!important}
    :root{--hh:0px!important}html,body{overflow:hidden!important}#v-map .map-holder{height:100vh!important;border:0!important}
    #stage{height:100vh!important}
    .map-holder .maptools{top:auto!important;bottom:0!important;padding:0 20px 20px!important;align-items:flex-start!important}
    #hovercard{width:290px!important;max-width:none!important;left:var(--hx)!important;top:var(--hy)!important}   /* картка — під точкою, щоб її не закривати */
    .drag #hovercard{visibility:hidden!important}`});
  await p.evaluate(()=>document.fonts.ready);
  await p.evaluate(()=>{const c=document.createElement('div');
    c.innerHTML='<svg width="22" height="30" viewBox="0 0 22 30"><path d="M2 2v21l5.2-4.8 3.6 8.4 4-1.7-3.6-8.2H18z" fill="#fff" stroke="#141414" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    Object.assign(c.style,{position:'fixed',left:0,top:0,zIndex:99999,pointerEvents:'none',transform:'translate(-100px,-100px)'});document.body.appendChild(c);
    addEventListener('mousemove',e=>{c.style.transform=`translate(${e.clientX-2}px,${e.clientY-2}px)`},true)});
  await p.clock.runFor(2500);
  await p.evaluate(()=>{dispatchEvent(new Event('resize'));bigSim.size();bigSim.reset();bigSim.user=true});
  // поки тема вибрана, її нотатки м'яко розходяться сходинками обабіч вузла теми: підписи не накладаються,
  // а коли тягнеш тему, нотатки пружно йдуть за нею
  await p.evaluate(()=>{const S=bigSim,step=S.step;let cur=null,slot=null,k=0;S.step=t=>{const m=S.mouse;if(!S.drag)S.mouse=null;step(t);S.mouse=m;if(!S.drag&&!window.wantHover)S.hover=null;   // вузли не тікають від курсора, інакше їх не схопити
    const f=S.focusTag;if(!f){cur=null;return}
    const hub=S.nodes.find(n=>n.id==='#'+f);
    if(cur!==f){cur=f;k=0;const ns=S.nodes.filter(n=>n.kind==='note'&&BY[n.id].tags.includes(f)).sort((a,b)=>a.y-b.y),m=(ns.length-1)/2;
      const s0=ns[0].x<ns[1].x?-1:1;slot=ns.map((n,i)=>{const y=(i-m)/m*160;return [n,(i%2?-s0:s0)*96*Math.sqrt(1-(y/230)**2),y]})}
    k=Math.min(1,k+.012);const R=1/1.7;
    if(S.drag!==hub){hub.vx+=(S.home[0]-hub.x)*.06*k;hub.vy+=(S.home[1]-hub.y)*.06*k}
    slot.forEach(([n,sx,sy])=>{if(n===S.drag)return;n.vx+=(hub.x+sx*R-n.x)*.05*k;n.vy+=(hub.y+sy*R-n.y)*.05*k})}});
  let f=0, mx=400, my=600;
  const shot=async()=>{await p.clock.runFor(1000/FPS);await p.screenshot({path:path.join(OUT,String(f++).padStart(5,'0')+'.png')})};
  const move=async(x,y)=>{mx=x;my=y;await p.mouse.move(x,y)};
  const hold=async n=>{for(let i=0;i<n;i++)await shot()};
  // де зараз вузол (він живий і весь час трохи рухається)
  const at=id=>p.evaluate(id=>{const n=bigSim.nodes.find(n=>n.id===id),v=bigSim.view;return [n.x*v.s+v.x,n.y*v.s+v.y]},id);
  const box=s=>p.evaluate(s=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);
  const go=async(target,n,bend=26)=>{const x0=mx,y0=my;for(let i=1;i<=n;i++){const [x,y]=await target(),t=ease(i/n);await move(lerp(x0,x,t)+Math.sin(t*Math.PI)*bend,lerp(y0,y,t));await shot()}};
  // камера: плавно до рамки навколо вузлів (null — уся середина мапи)
  const view=()=>p.evaluate(()=>({...bigSim.view}));
  const v0=await view();
  const cam=tag=>p.evaluate(tag=>{const S=bigSim,n=S.nodes.find(n=>n.id==='#'+tag),s=1.7;S.home=[n.x,n.y];return {s,x:S.w/2-n.x*s,y:S.h/2+22-n.y*s}},tag);
  const setV=v=>p.evaluate(v=>{bigSim.view=v;bigSim.user=true},v);
  const camTo=async(v1,n)=>{const a=await view();for(let i=1;i<=n;i++){const t=ease(i/n);await setV({s:lerp(a.s,v1.s,t),x:lerp(a.x,v1.x,t),y:lerp(a.y,v1.y,t)});await shot()}};
  // 1. уся мапа, курсор іде до «теми»
  await hold(24); await go(()=>box('#m-ftbtn'),30);
  await p.mouse.click(mx,my); await hold(12);
  await go(()=>box(`#m-legend [data-ft="${TAG}"]`),26,8); await hold(6);
  const c1=await cam(TAG); await p.mouse.click(mx,my); await move(mx,my); await hold(10);
  await camTo(c1,44); await hold(34);
  // 2. тягнемо вузол теми, за ним — її нотатки
  const drag=async(id,pts,n)=>{await p.evaluate(()=>document.body.classList.add('drag'));await go(()=>at(id),26);await hold(4);await p.mouse.down();const v=await view();
    for(const [dx,dy] of pts){const x0=mx,y0=my;for(let i=1;i<=n;i++){const t=ease(i/n);await move(lerp(x0,x0+dx,t)+Math.sin(t*Math.PI)*18,lerp(y0,y0+dy,t));await shot()}}
    const g=await view();if(g.x!==v.x)throw Error('тягнеться мапа, а не вузол');await p.mouse.up();await hold(10)};
  await drag('#'+TAG,[[86,-80],[-168,120],[84,-44]],26);
  const ids=await p.evaluate(t=>NOTES.filter(n=>n.tags.includes(t)).map(n=>[n.id,n.excerpt.length,n.title]),TAG); console.log(ids);
  // 3. наведення на нотатку
  await go(async()=>{const [x,y]=await at(NOTE||ids[0][0]);return [x-5,y+3]},30);
  for(let i=0;i<84;i++){const [x,y]=await at(NOTE||ids[0][0]);await p.evaluate(([x,y])=>{const c=document.documentElement.style;c.setProperty('--hx',Math.max(14,Math.min(x-145,128))+'px');c.setProperty('--hy',y+34+'px')},[x,y]);if(!i)await p.evaluate(()=>{window.wantHover=true;document.body.classList.remove('drag')});await move(lerp(mx,x-5,.5),lerp(my,y+3,.5));await shot()}
  // 4. знімаємо тему, повертаємось до всієї мапи — кінець стикується з початком
  await go(async()=>[430,600],16);await move(400,600);
  await p.evaluate(()=>{window.wantHover=false;bigSim.mouse=null;bigSim.hover=null;bigSim.focusTag=null;renderLegend()});
  await camTo(v0,46); await hold(20);
  console.log('frames',f,(f/FPS).toFixed(1)+' s');await b.close();
})();
