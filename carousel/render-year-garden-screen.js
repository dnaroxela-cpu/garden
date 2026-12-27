// Підсумки року, «цифровий сад» — як звичайний запис екрана: справжня сторінка #map у вікні 1440×900, знято ділянку 540×675 (→ 1080×1350, 60 к/с).
// Камера сама не рухається й не наближає: мапу зсуває лише рука (перетягування порожнього місця), картки й підсвітка — як на сайті.
// node carousel/render-year-garden-screen.js <тека кадрів>   → JPG-кадри (4 процеси паралельно; EVERY=30 — швидка чернетка)
// ffmpeg -framerate 60 -i <тека>/%05d.jpg … → out/year/garden-screen.mp4
const {chromium}=require('playwright'), path=require('path'), fs=require('fs'), {fork}=require('child_process');
const OUT=process.argv[2]||path.join(__dirname,'frames'), FPS=60, EVERY=+process.env.EVERY||1, JOBS=+process.env.JOBS||4, ME=process.env.SHARD;
const CLIP={x:446,y:122,width:540,height:675};
if(ME===undefined){fs.mkdirSync(OUT,{recursive:true});for(let i=0;i<JOBS;i++)fork(__filename,[OUT],{env:{...process.env,SHARD:i}}).on('exit',c=>{if(c)process.exitCode=1});return}
// руки-курсори: контури Phosphor Icons (MIT), білі з темним обведенням, як у macOS; [контур, точка дотику x, y у 256]
const HANDS={
  grab:['M216,64v90.93c0,46.2-36.85,84.55-83,85.06A83.71,83.71,0,0,1,72.6,215.4C50.79,192.33,26.15,136,26.15,136a16,16,0,0,1,6.53-22.23c7.66-4,17.1-.84,21.4,6.62l21,36.44a6.09,6.09,0,0,0,6,3.09l.12,0A8.19,8.19,0,0,0,88,151.74V48a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V112a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V32a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V120a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V64.45c0-8.61,6.62-16,15.23-16.43A16,16,0,0,1,216,64Z',130,130],
  pointer:['M224,104v50.93c0,46.2-36.85,84.55-83,85.06A83.71,83.71,0,0,1,80.6,215.4C58.79,192.33,34.15,136,34.15,136a16,16,0,0,1,6.53-22.23c7.66-4,17.1-.84,21.4,6.62l21,36.44a6.09,6.09,0,0,0,6,3.09l.12,0A8.19,8.19,0,0,0,96,151.74V32a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V104a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V88a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V112a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25v-7.28c0-8.61,6.62-16,15.23-16.43A16,16,0,0,1,224,104Z',112,20],
  grabbing:['M216,104v48a88,88,0,0,1-176,0V136a16,16,0,0,1,32,0v8a8,8,0,0,0,16,0V88a16,16,0,0,1,32,0v16a8,8,0,0,0,16,0V88a16,16,0,0,1,32,0v16a8,8,0,0,0,16,0,16,16,0,0,1,32,0Z',130,130]};
(async()=>{
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:1440,height:900},deviceScaleFactor:2});
  // власний годинник: усі процеси проживають ту саму сцену кадр у кадр
  await p.addInitScript(t=>{localStorage.setItem('theme',t);localStorage.setItem('theme-mode',t);
    let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
    let q=[],id=0;window.__t=0;performance.now=()=>__t;
    window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(a=>a[0]!==i)};
    window.__tick=dt=>{__t+=dt;const r=q;q=[];r.forEach(a=>a[1](__t));for(const a of document.getAnimations()){if(!a.__c){a.__c=1;a.pause();a.__at=0}a.__at+=dt;a.currentTime=a.__at}}},process.env.THEME||'dark');
  await p.goto('file://'+path.join(__dirname,'..','docs','index.html')+'#map');
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(600);
  await p.evaluate(H=>{const c=document.createElement('div');c.id='cur';Object.assign(c.style,{position:'fixed',left:0,top:0,zIndex:99999,pointerEvents:'none'});
    c.innerHTML=Object.entries(H).map(([k,[d]])=>`<svg data-k="${k}" width="25" height="25" viewBox="0 0 256 256" style="position:absolute;overflow:visible;display:none;filter:drop-shadow(0 1px 1.2px rgba(0,0,0,.45))"><path d="${d}" fill="#fff" stroke="#111" stroke-width="13" stroke-linejoin="round" paint-order="stroke"/></svg>`).join('');document.body.appendChild(c);
    for(let i=0;i<300;i++)__tick(1000/60);
    window.__cur=(x,y)=>{let k=document.querySelector('#homeMap').style.cursor||'grab';if(window.__down)k='grabbing';
      for(const s of c.children){s.style.display=s.dataset.k===k?'':'none';s.style.left=x-H[s.dataset.k][1]*25/256+'px';s.style.top=y-H[s.dataset.k][2]*25/256+'px'}
      const hc=document.querySelector('#hovercard');if(bigSim.drag){hc.style.visibility='hidden';lastHover=null}else hc.style.visibility=''}},HANDS);
  let f=0,m=[790,610];
  const at=id=>p.evaluate(id=>{const n=bigSim.nodes.find(n=>n.t.startsWith(id)),r=document.querySelector('#homeMap').getBoundingClientRect();return [n.x*bigSim.view.s+bigSim.view.x+r.left,n.y*bigSim.view.s+bigSim.view.y+r.top]},id);
  const frame=async()=>{await p.mouse.move(m[0],m[1]);await p.evaluate(([x,y])=>{__tick(1000/60);__cur(x,y)},m);
    if(f%EVERY===0&&(f/EVERY)%JOBS===+ME)await p.screenshot({path:path.join(OUT,String(f/EVERY).padStart(5,'0')+'.jpg'),type:'jpeg',quality:97,clip:CLIP});f++};
  // рука: швидкий старт, довге м'яке гальмування, легка дуга й ледь помітне тремтіння
  const hand=t=>{const u=Math.pow(t,.82);return u*u*u*(u*(6*u-15)+10)};
  let k=0;const shake=()=>{k++;return [Math.sin(k*.041)*.5+Math.sin(k*.097+1)*.25,Math.cos(k*.036)*.45+Math.sin(k*.083)*.25]};
  const move=async(sec,to,bend=0,off=[0,0])=>{const a=[...m],n=Math.round(sec*FPS);for(let i=1;i<=n;i++){const t=hand(i/n),q=typeof to==='string'?await at(to):to,e=[q[0]+off[0],q[1]+off[1]];
      const L=Math.hypot(e[0]-a[0],e[1]-a[1])||1,s=Math.sin(Math.PI*t)*bend,w=shake();m=[a[0]+(e[0]-a[0])*t-(e[1]-a[1])/L*s+w[0]*t,a[1]+(e[1]-a[1])*t+(e[0]-a[0])/L*s+w[1]*t];await frame()}};
  const rest=async sec=>{const a=[...m],w0=shake();for(let i=0;i<sec*FPS;i++){const w=shake();m=[a[0]+w[0]-w0[0],a[1]+w[1]-w0[1]];await frame()}};
  const down=async v=>{await (v?p.mouse.down():p.mouse.up());await p.evaluate(v=>{window.__down=v},v)};
  // порожнє місце поруч із бажаною точкою, щоб узятися за мапу, а не за нотатку
  const blank=w=>p.evaluate(w=>{const r=document.querySelector('#homeMap').getBoundingClientRect(),v=bigSim.view;let best=w,bs=-1e9;for(let x=w[0]-70;x<=w[0]+70;x+=10)for(let y=w[1]-70;y<=w[1]+70;y+=10){const d=Math.min(...bigSim.nodes.map(n=>Math.hypot(n.x*v.s+v.x+r.left-x,n.y*v.s+v.y+r.top-y))),s=Math.min(d,48)*3-Math.hypot(x-w[0],y-w[1])*.4;if(s>bs){bs=s;best=[x,y]}}return best},w);
  const pan=async(from,d,sec)=>{await move(1.1,await blank(from),14);await rest(.15);await down(true);await rest(.12);await move(sec,[m[0]+d[0],m[1]+d[1]],10);await rest(.15);await down(false);await rest(.35)};

  await rest(.7);
  await move(1.2,'#curiosity',26,[3,3]); await rest(1.9);
  await move(1.2,'Стиснення як розуміння',-22,[2,3]); await rest(2.6);
  await pan([760,560],[-70,-190],1.7);
  await move(1.2,'Спектр свідомості',18,[2,2]); await rest(1.9);
  await pan([700,330],[60,215],1.8);
  await move(1.2,'(хаб) Cмак',20,[2,2]); await rest(1.1);
  await down(true); await rest(.12); {const a=[...m]; await move(1.5,[a[0]-165,a[1]+95],-34); await rest(.25); await move(1.5,[a[0]-40,a[1]+150],-30); await rest(.35)} await down(false);
  await rest(1.1);
  await move(1.1,'Curious. The Desire',-20,[2,3]); await rest(2.4);
  await move(1.2,await blank([800,690]),24); await rest(1);
  const sum=await p.evaluate(()=>bigSim.nodes.reduce((a,n)=>a+n.x*3+n.y,0).toFixed(6));
  console.log(`процес ${ME}: кадрів ${f} (${(f/FPS).toFixed(1)} с), стан ${sum}`); await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
