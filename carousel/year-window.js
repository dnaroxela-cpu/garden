// Справжня сторінка сайту у квадратному вікні Safari на майже білому тлі (слайд 1080×1350, 60 к/с): рамка, курсор, список <select> як у macOS, спільний годинник для процесів.
// Користуються render-year-garden-tags.js і render-year-shelf-tabs.js: module.exports(файл, адреса, сцена).
const {chromium}=require('playwright'), path=require('path'), fs=require('fs'), {fork}=require('child_process');
const OUT=process.argv[2]||path.join(__dirname,'frames'), FPS=60, EVERY=+process.env.EVERY||1, JOBS=+process.env.JOBS||4, ME=process.env.SHARD;
const SITE=path.resolve(process.env.SITE||path.join(__dirname,'..','docs')), W=784, H=728, K=1.25;
const SF=['Regular','Medium'].map(w=>path.join(__dirname,'fonts','SF-Pro-Text-'+w+'.otf')).filter(f=>fs.existsSync(f));
const FONT=SF.map(f=>`@font-face{font-family:SFT;font-weight:${/Medium/.test(f)?500:400};src:url(data:font/otf;base64,${fs.readFileSync(f).toString('base64')})}`).join('');
const FF='SFT,Inter,"Helvetica Neue",Arial,sans-serif';

// вікно Safari: панель, тінь і заокруглення; місце сторінки прозоре
const frameHTML=`<style>${FONT}*{margin:0;box-sizing:border-box}body{width:1080px;height:1350px;font-family:${FF}}
svg.bg{position:absolute;inset:0}.bar{position:absolute;left:50px;top:185px;width:980px;height:70px;background:#fbfbfb;border-radius:20px 20px 0 0;border-bottom:1px solid #d9d9d9;display:flex;align-items:center}
.d{width:16px;height:16px;border-radius:50%;position:absolute;top:27px}.i{position:absolute;top:22px;width:26px;height:26px;fill:none;stroke:#5b5b5f;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
.url{position:absolute;left:270px;width:440px;top:14px;height:42px;border-radius:11px;background:#ececee;color:#2b2b2e;font-size:18.5px;display:flex;align-items:center;justify-content:center;gap:8px}.url svg{width:14px;height:17px}
.win{position:absolute;left:50px;top:185px;width:980px;height:980px;border-radius:20px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.16)}</style>
<svg class="bg" width="1080" height="1350"><defs><mask id="m"><rect width="1080" height="1350" fill="#fff"/><rect x="50" y="185" width="980" height="980" rx="20" fill="#000"/></mask><filter id="s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="26"/></filter><filter id="s2" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="4"/></filter></defs>
<g mask="url(#m)"><rect width="1080" height="1350" fill="#F7F6F3"/><rect x="58" y="212" width="964" height="972" rx="24" filter="url(#s)" fill="#000" opacity=".26"/><rect x="50" y="188" width="980" height="980" rx="20" filter="url(#s2)" fill="#000" opacity=".14"/></g></svg>
<div class="bar"><i class="d" style="left:24px;background:#ff5f57"></i><i class="d" style="left:50px;background:#febc2e"></i><i class="d" style="left:76px;background:#28c840"></i>
<svg class="i" style="left:122px" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="M9 4.5v15M5 8h1.6M5 11h1.6"/></svg>
<svg class="i" style="left:176px" viewBox="0 0 24 24"><path d="M15 4.5 7.5 12l7.5 7.5"/></svg><svg class="i" style="left:214px;stroke:#bdbdc1" viewBox="0 0 24 24"><path d="m9 4.5 7.5 7.5L9 19.500"/></svg>
<div class="url"><svg viewBox="0 0 14 17"><rect x="1" y="7" width="12" height="9.500" rx="2" fill="#6b6b70"/><path d="M3.800 7V4.700a3.200 3.200 0 0 1 6.400 0V7" fill="none" stroke="#6b6b70" stroke-width="1.700"/></svg>dnaroxela-cpu.github.io</div>
<svg class="i" style="left:836px" viewBox="0 0 24 24"><path d="M12 15V2.500M8 6l4-3.700L16 6M8 9.500H5.500v12h13v-12H16"/></svg><svg class="i" style="left:882px" viewBox="0 0 24 24"><path d="M12 4.500v15M4.500 12h15"/></svg><svg class="i" style="left:928px" viewBox="0 0 24 24"><rect x="3" y="7.500" width="13.500" height="13.500" rx="2.500"/><path d="M7.500 7.500V5.500A2.500 2.500 0 0 1 10 3h8.500A2.500 2.500 0 0 1 21 5.500V14a2.500 2.500 0 0 1-2.500 2.500h-2"/></svg></div><div class="win"></div>`;

module.exports=(file,hash,scene)=>{
if(ME===undefined){(async()=>{fs.mkdirSync(OUT,{recursive:true});
  for(let i=0;i<JOBS;i++)fork(file,[OUT],{env:{...process.env,SHARD:i}}).on('exit',c=>{if(c)process.exitCode=1});
  const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1350}});await p.setContent(frameHTML);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(OUT,'frame.png'),omitBackground:true});await b.close()})();return}
play(hash,scene).catch(e=>{console.error(e);process.exit(1)})};

// курсори: стрілка macOS і руки Phosphor Icons (MIT); [контур, точка дотику x, y у 256, ширина обведення, заливка, обведення]
const HANDS={
  default:['M60,20 L60,196 L101,157 L128,220 L160,206 L133,145 L190,145 Z',60,20,16,'#000','#fff'],
  grab:['M216,64v90.93c0,46.2-36.85,84.55-83,85.06A83.71,83.71,0,0,1,72.6,215.4C50.79,192.33,26.15,136,26.15,136a16,16,0,0,1,6.53-22.23c7.66-4,17.1-.84,21.4,6.62l21,36.44a6.09,6.09,0,0,0,6,3.09l.12,0A8.19,8.19,0,0,0,88,151.74V48a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V112a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V32a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V120a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V64.45c0-8.61,6.62-16,15.23-16.43A16,16,0,0,1,216,64Z',130,130,13,'#fff','#111'],
  pointer:['M224,104v50.93c0,46.2-36.85,84.55-83,85.06A83.71,83.71,0,0,1,80.6,215.4C58.79,192.33,34.15,136,34.15,136a16,16,0,0,1,6.53-22.23c7.66-4,17.1-.84,21.4,6.62l21,36.44a6.09,6.09,0,0,0,6,3.09l.12,0A8.19,8.19,0,0,0,96,151.74V32a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V104a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25V88a16,16,0,0,1,16.77-16c8.61.4,15.23,7.82,15.23,16.43V112a8,8,0,0,0,8.53,8,8.17,8.17,0,0,0,7.47-8.25v-7.28c0-8.61,6.62-16,15.23-16.43A16,16,0,0,1,224,104Z',112,20,13,'#fff','#111'],
  grabbing:['M216,104v48a88,88,0,0,1-176,0V136a16,16,0,0,1,32,0v8a8,8,0,0,0,16,0V88a16,16,0,0,1,32,0v16a8,8,0,0,0,16,0V88a16,16,0,0,1,32,0v16a8,8,0,0,0,16,0,16,16,0,0,1,32,0Z',130,130,13,'#fff','#111']};
async function play(hash,scene){
  const b=await chromium.launch(), p=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:K});
  await p.route(/^https?:\/\/(?!fonts\.|is1-ssl\.mzstatic|covers\.openlibrary)/,r=>r.abort());   // з мережі — лише шрифти й обкладинки
  await p.addInitScript(t=>{localStorage.setItem('theme',t);localStorage.setItem('theme-mode',t);
    let s=7;Math.random=()=>{s=(s*16807)%2147483647;return s/2147483647};
    let q=[],id=0;window.__t=0;performance.now=()=>__t;
    let tq=[],ti=1e6;window.setTimeout=(f,d=0,...a)=>{tq.push([++ti,__t+(+d||0),f,a]);return ti};window.clearTimeout=i=>{tq=tq.filter(a=>a[0]!==i)};
    window.requestAnimationFrame=f=>{q.push([++id,f]);return id};window.cancelAnimationFrame=i=>{q=q.filter(a=>a[0]!==i)};
    window.__tick=dt=>{__t+=dt;const due=tq.filter(a=>a[1]<=__t);tq=tq.filter(a=>a[1]>__t);due.forEach(a=>{if(typeof a[2]==='function')a[2](...a[3])});const r=q;q=[];r.forEach(a=>a[1](__t));for(const a of document.getAnimations()){if(!a.__c){a.__c=1;a.pause();a.__at=0}a.__at+=dt;a.currentTime=a.__at}}},process.env.THEME||'dark');
  await p.goto('file://'+path.join(SITE,'index.html')+hash,{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>document.fonts.ready); await p.waitForTimeout(600);
  await p.addStyleTag({content:FONT+`::-webkit-scrollbar{display:none}
    #mn{position:fixed;z-index:9000;padding:5px;border-radius:8px;background:#ececee;box-shadow:0 0 0 .5px rgba(0,0,0,.35),0 10px 30px rgba(0,0,0,.4);font:13px/21px ${FF};color:#1b1b1d;overflow:hidden}
    #mn div{height:21px;padding-left:22px;border-radius:5px;position:relative;white-space:nowrap}#mn .h{background:#0a64d8;color:#fff}#mn .c::before{content:"";position:absolute;left:7px;top:5px;width:4px;height:8px;border:solid currentColor;border-width:0 1.6px 1.6px 0;transform:rotate(40deg)}`});
  await p.evaluate(H=>{const c=document.createElement('div');c.id='cur';Object.assign(c.style,{position:'fixed',left:0,top:0,zIndex:99999,pointerEvents:'none'});
    c.innerHTML=Object.entries(H).map(([k,[d,,,sw,f,s]])=>`<svg data-k="${k}" width="25" height="25" viewBox="0 0 256 256" style="position:absolute;overflow:visible;display:none;filter:drop-shadow(0 1px 1.2px rgba(0,0,0,.45))"><path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw*(k==='default'?1.6:1)}" stroke-linejoin="round" paint-order="stroke"/></svg>`).join('');document.body.appendChild(c);
    for(let i=0;i<120;i++)__tick(1000/60);
    // список тем, як у macOS: вибраний пункт — на місці кнопки, список не виходить за вікно
    window.__menu=sel=>{document.querySelector('#mn')?.remove();if(!sel)return;const s=document.querySelector(sel);
      const r=s.getBoundingClientRect(),m=document.createElement('div');m.id='mn';m.innerHTML=[...s.options].slice(0,20).map((o,i)=>`<div data-v="${o.value}"${i===s.selectedIndex?' class="c"':''}>${o.textContent}</div>`).join('');
      m.style.width=Math.max(r.width+12,sel==='#tagsel'?250:190)+'px';document.body.appendChild(m);const h=m.offsetHeight;m.style.left=r.left-6+'px';m.style.top=Math.max(76,Math.min(innerHeight-h-10,r.top+r.height/2-16-s.selectedIndex*21))+'px'};
    window.__pick=(sel,v)=>{const s=document.querySelector(sel);s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))};
    window.__cur=(x,y)=>{const m=document.querySelector('#mn'),el=document.elementFromPoint(x,y);if(m)m.querySelectorAll('div').forEach(d=>d.classList.toggle('h',d===el));
      let k=m||!el?'default':getComputedStyle(el).cursor;if(window.__down)k='grabbing';if(!H[k])k='default';
      for(const s of c.children){s.style.display=s.dataset.k===k?'':'none';s.style.left=x-H[s.dataset.k][1]*25/256+'px';s.style.top=y-H[s.dataset.k][2]*25/256+'px'}}},HANDS);
  let f=0,m=[610,150];const marks=[];
  const at=t=>p.evaluate(t=>{const n=gardenSim.nodes.find(n=>n.t.startsWith(t)),r=gardenSim.canvas.getBoundingClientRect();return [n.x*gardenSim.view.s+gardenSim.view.x+r.left,n.y*gardenSim.view.s+gardenSim.view.y+r.top]},t);
  const box=(sel,fx=.5,fy=.5)=>p.evaluate(([s,fx,fy])=>{const r=document.querySelector(s).getBoundingClientRect();return [r.left+r.width*fx,r.top+r.height*fy]},[sel,fx,fy]);
  const frame=async()=>{await p.mouse.move(m[0],m[1]);await p.evaluate(([x,y])=>{__tick(1000/60);__cur(x,y)},m);
    if(f%EVERY===0&&(f/EVERY)%JOBS===+ME)await p.screenshot({path:path.join(OUT,String(f/EVERY).padStart(5,'0')+'.jpg'),type:'jpeg',quality:97});f++};
  const hand=t=>{const u=Math.pow(t,.82);return u*u*u*(u*(6*u-15)+10)};
  let k=0;const shake=()=>{k++;return [Math.sin(k*.041)*.5+Math.sin(k*.097+1)*.25,Math.cos(k*.036)*.45+Math.sin(k*.083)*.25]};
  const move=async(sec,to,bend=0,still)=>{const a=[...m],n=Math.round(sec*FPS);for(let i=1;i<=n;i++){const t=hand(i/n),e=typeof to==='string'?await at(to):typeof to==='function'?await to():to;
      const L=Math.hypot(e[0]-a[0],e[1]-a[1])||1,s=Math.sin(Math.PI*t)*bend,w=still?[0,0]:shake();m=[a[0]+(e[0]-a[0])*t-(e[1]-a[1])/L*s+w[0]*t,a[1]+(e[1]-a[1])*t+(e[0]-a[0])/L*s+w[1]*t];await frame()}};
  const rest=async sec=>{const a=[...m],w0=shake();for(let i=0;i<sec*FPS;i++){const w=shake();m=[a[0]+w[0]-w0[0],a[1]+w[1]-w0[1]];await frame()}};
  const down=async v=>{await (v?p.mouse.down():p.mouse.up());await p.evaluate(v=>{window.__down=v},v)};
  // після перемальовування: дочекатися картинок, щоб жодна не блимнула
  const settle=async()=>{await p.waitForTimeout(80);await Promise.race([p.evaluate(()=>Promise.all([...document.images].filter(i=>i.offsetParent).map(i=>{i.loading='eager';return i.decode().catch(()=>{})})).then(()=>1)),new Promise(r=>setTimeout(r,8000))])};
  // вибрати пункт у <select>: до кнопки → список → пункт
  const pick=async(sel,v)=>{await move(.8,await box(sel,.62),12);await rest(.12);await p.evaluate(s=>__menu(s),sel);await rest(.3);
    await move(.65,await box(`#mn [data-v="${v}"]`,.5),-8);await rest(.22);await p.evaluate(([s,v])=>{__menu();__pick(s,v)},[sel,v]);await settle();marks.push(v+' '+(f/FPS).toFixed(1))};
  const click=async()=>{await down(true);await rest(.06);await down(false);await settle()};
  // гортання трекпадом: різкий початок, довге згасання; sel — елемент, що гортається вбік, без нього — сторінка
  const scroll=async(d,sec,sel)=>{const a=await p.evaluate(s=>s?document.querySelector(s).scrollLeft:scrollY,sel),n=Math.round(sec*FPS),m0=[...m],w0=shake();
    for(let i=1;i<=n;i++){const x=i/n,k=(1-Math.pow(1-x,3))*.55+x*x*(3-2*x)*.45;
      await p.evaluate(([s,v])=>{if(s)document.querySelector(s).scrollLeft=v;else scrollTo({top:v,behavior:'instant'})},[sel,a+d*k]);const w=shake();m=[m0[0]+w[0]-w0[0],m0[1]+w[1]-w0[1]];await frame()}};
  await scene({p,m:()=>m,marks,at,box,frame,move,rest,down,pick,click,scroll,settle,start:[...m],time:()=>(f/FPS).toFixed(1)});
  const sum=await p.evaluate(()=>__t);
  console.log(`процес ${ME}: кадрів ${f} (${(f/FPS).toFixed(1)} с), ${sum.toFixed(1)}, ${marks.join(' · ')}`); await b.close();
}
