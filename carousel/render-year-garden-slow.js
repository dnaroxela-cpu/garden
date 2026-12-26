// Підсумки року, «цифровий сад» — спокійна версія: одна неперервна повільна сцена, 1080×1350, 60 к/с.
// Близько → уся мапа → дві нотатки → перетягування теми → назад до початкового кадру (стикується в петлю).
// node carousel/render-year-garden-slow.js <тека для кадрів>; далі ffmpeg -framerate 60 (див. CLAUDE.md) → out/year/garden-slow.mp4
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const OUT=process.argv[2]||path.join(__dirname,'frames'), FPS=60, EVERY=+process.env.EVERY||1;   // EVERY=30 — швидка чернетка
const N1='Стиснення як розуміння', N2='Wonderstruck', TAG='#beauty';
fs.mkdirSync(OUT,{recursive:true});
const mj=t=>t*t*t*(t*(6*t-15)+10), cl=v=>Math.max(0,Math.min(1,v)), lerp=(a,b,t)=>a+(b-a)*t;   // рух без ривків на старті й фініші
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:432,height:540},deviceScaleFactor:2.5});
  await p.addInitScript(t=>{localStorage.setItem('theme',t);localStorage.setItem('theme-mode',t)},process.env.THEME||'dark');
  await p.clock.install();
  await p.goto('file://'+path.join(__dirname,'..','docs','index.html')+'#map');
  await p.addStyleTag({content:`header,.bar,.maptools,.map-note{display:none!important}
    :root{--hh:0px!important}html,body{overflow:hidden!important}#v-map .map-holder,#stage{height:100vh!important;border:0!important}
    #hovercard{width:290px!important;max-width:none!important;left:var(--hx)!important;top:var(--hy)!important;opacity:var(--ho,0)!important;animation:none!important;transition:none!important;transform:none!important}`});
  await p.evaluate(()=>document.fonts.ready);
  await p.clock.runFor(2500);
  await p.evaluate(()=>{const c=document.createElement('div');c.id='cur';
    c.innerHTML='<svg width="22" height="30" viewBox="0 0 22 30"><path d="M2 2v21l5.2-4.8 3.6 8.4 4-1.7-3.6-8.2H18z" fill="#fff" stroke="#141414" stroke-width="1.8" stroke-linejoin="round"/></svg>';
    Object.assign(c.style,{position:'fixed',left:0,top:0,zIndex:99999,pointerEvents:'none'});document.body.appendChild(c);
    dispatchEvent(new Event('resize'));bigSim.size();bigSim.reset();bigSim.user=true;
    // поки курсор у дорозі, нотатки на шляху не спалахують
    window.calm=true;const d=bigSim.draw;bigSim.draw=t=>{if(calm&&!bigSim.drag)bigSim.hover=null;d(t)}});
  const ids=await p.evaluate(a=>a.map(t=>NOTES.find(n=>n.title.startsWith(t)).id),[N1,N2]);
  const at=id=>p.evaluate(id=>{const n=bigSim.nodes.find(n=>n.id===id);return [n.x,n.y]},id);
  const W=432,H=540,v0=await p.evaluate(()=>({...bigSim.view}));
  // камера: центр у координатах мапи + масштаб; масштаб змінюється рівномірно на око (логарифм)
  let C={x:(W/2-v0.x)/v0.s,y:(H/2-v0.y)/v0.s,s:v0.s}, f=0, m=[470,470];
  const full={...C};
  const scr=q=>[(q[0]-C.x)*C.s+W/2,(q[1]-C.y)*C.s+H/2];
  const frame=async()=>{
    await p.evaluate(([c,m,W,H])=>{bigSim.view={s:c.s,x:W/2-c.x*c.s,y:H/2-c.y*c.s};document.querySelector('#cur').style.transform=`translate(${m[0]-2}px,${m[1]-2}px)`},[C,m,W,H]);
    await p.mouse.move(m[0],m[1]); await p.clock.runFor(f%3?17:16);
    if(f%EVERY===0)await p.screenshot({path:path.join(OUT,String(f/EVERY).padStart(5,'0')+'.png')});f++};
  // сцена: за sec секунд камера йде до cam, курсор — до вузла id (живого), з м'якою дугою
  const go=async(sec,cam,target,bend=0)=>{const c0={...C},m0=[...m],n=Math.round(sec*FPS);
    for(let i=1;i<=n;i++){const t=mj(i/n);
      if(cam)C={x:lerp(c0.x,cam.x,t),y:lerp(c0.y,cam.y,t),s:Math.exp(lerp(Math.log(c0.s),Math.log(cam.s),t))};
      if(target){const q=typeof target==='string'?scr(await at(target)):target;m=[lerp(m0[0],q[0],t)+Math.sin(t*Math.PI)*bend,lerp(m0[1],q[1],t)]}
      await frame()}};
  const near=async(id,k,dy)=>{const q=await at(id),s=full.s*k;return {x:lerp(q[0],full.x,.25),y:q[1]+dy/s,s}};
  const set=o=>p.evaluate(o=>{for(const k in o)document.documentElement.style.setProperty(k,o[k])},o);
  const read=async(id,sec)=>{const n=Math.round(sec*FPS);await p.evaluate(()=>{window.calm=false});
    for(let i=0;i<n;i++){m=scr(await at(id));await set({'--hx':Math.max(14,Math.min(m[0]-145,W-304))+'px','--hy':m[1]+36+'px','--ho':mj(cl((i-18)/36))*mj(cl((n-i)/30))});await frame()}
    await p.evaluate(()=>{window.calm=true})};
  const hub=await p.evaluate(()=>{const n=bigSim.nodes.find(n=>n.t.startsWith('(хаб) Cмак'))||bigSim.nodes[0];return [n.x,n.y]});
  const start={x:hub[0],y:hub[1],s:full.s*1.9}; C={...start};
  for(let i=0;i<30;i++)await p.clock.runFor(16);
  await go(.6);
  await go(4.6,full);
  await go(3.4,await near(ids[0],1.45,60),ids[0],-24); await read(ids[0],3.4);
  await go(4,await near(ids[1],1.45,60),ids[1],30); await read(ids[1],3.4);
  await go(3.6,{...full,s:full.s*1.15},TAG,20);
  await p.evaluate(()=>{window.calm=false}); await go(.8,null,TAG);
  await p.mouse.down(); const q=[...m];
  {const n=5.4*FPS;for(let i=1;i<=n;i++){const t=mj(i/n)*Math.PI*2;m=[q[0]-Math.sin(t)*92,q[1]+(1-Math.cos(t))*62];await frame()}}   // повільна петля й назад на місце
  await p.mouse.up(); await go(.7); await p.evaluate(()=>{window.calm=true});
  const h2=await p.evaluate(()=>{const n=bigSim.nodes.find(n=>n.t.startsWith('(хаб) Cмак'))||bigSim.nodes[0];return [n.x,n.y]});
  await go(4,{x:h2[0],y:h2[1],s:start.s},[480,470],10); await go(.6);
  console.log('кадрів',f,(f/FPS).toFixed(1)+' с');await b.close();
})();
