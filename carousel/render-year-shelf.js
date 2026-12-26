// Підсумки року, слайд «книжки»: прочитане цього року з Полиці сайту, 1080×1350.
// Книжки стають на полицю, далі по черзі (за часом читання) повертаються обкладинкою.
// node carousel/render-year-shelf.js <тека для кадрів> [рік]; далі ffmpeg (див. CLAUDE.md) → out/year/shelf.mp4
// Обкладинки-посилання беруться з мережі; якщо якоїсь немає, лишається кольорова з назвою (список — у консолі).
const {chromium}=require('playwright'), path=require('path'), fs=require('fs');
const OUT=process.argv[2]||path.join(__dirname,'frames'), YEAR=+process.argv[3]||2026, FPS=30, W=4, ONLY=process.env.AT;
fs.mkdirSync(OUT,{recursive:true});
const CC=process.env.COVERS||path.join(__dirname,'covers'); // свої файли <id книжки>.jpg, сильніші за адресу з сайту
(async()=>{
  const b=await chromium.launch();
  const open=async()=>{
    const p=await b.newPage({viewport:{width:1080,height:1350},deviceScaleFactor:1});
    await p.addInitScript(t=>{localStorage.setItem('theme',t);localStorage.setItem('theme-mode',t)},process.env.THEME||'dark');   // темна тема сайту; THEME=light — світла
    await p.goto('file://'+path.join(__dirname,'..','docs','index.html')+'#shelf');
    if(CC){const have=Object.fromEntries(fs.readdirSync(CC).map(f=>[f.replace(/\.\w+$/,''),'file://'+path.resolve(CC,f)]));
      await p.evaluate(h=>BOOKS.forEach(b=>{if(h[b.id])b.cover=h[b.id]}),have)}
    const info=await p.evaluate(async YEAR=>{
      const list=BOOKS.filter(b=>!b.reading&&b.readYear===YEAR).sort((a,b)=>a.readSort-b.readSort),K=2.55;
      list.forEach(b=>b.title=b.title.replace(/’/g,"'"));BOOKS.splice(0,BOOKS.length,...list);bsSort='read';
      const order=Object.fromEntries(list.map((b,i)=>[b.id,i]));
      const o=document.createElement('div');o.id='yr';o.innerHTML=`<style>
        body{overflow:hidden!important}
        #yr{position:fixed;inset:0;z-index:99999;background:var(--bg);color:var(--ink);overflow:hidden;font-family:Onest,sans-serif}
        #yr *{transition:none!important;animation:none!important}
        #yr .cam{position:absolute;left:0;bottom:190px;transform-origin:0 100%}
        #yr .bs-row{display:block;position:relative;margin:0;padding:0;border:0;overflow:visible;height:0}
        #yr .bk-cell{position:absolute;bottom:0;margin:0!important;perspective:2600px}
        #yr .bk-cell .bk{transform:rotate(var(--tn))}
        #yr .bk-spine.band .bk-in{padding:14px 0 16px}
        #yr .line{position:absolute;left:0;right:0;bottom:188px;height:3px;background:var(--ink)}
        #yr .y-n{position:absolute;left:64px;top:56px;font:700 92px/1 Onest;letter-spacing:-.03em;white-space:nowrap}
        #yr .y-big{position:absolute;left:58px;top:64px;font:700 184px/.94 Onest;letter-spacing:-.045em;white-space:pre}
        #yr .y-m{position:absolute;right:64px;top:106px;font:400 32px/1 'IBM Plex Mono';color:var(--muted)}
        #yr .y-c{position:absolute;left:64px;right:64px;bottom:58px}
        #yr .y-c b{display:block;font:700 42px/1.15 Onest;white-space:nowrap}
        #yr .y-c span{display:block;margin-top:12px;font:400 30px/1.2 'IBM Plex Mono';color:var(--muted)}
        </style><div class="y-n"></div><div class="y-m"></div><div class="y-big"></div><div class="cam">${bookShelfHTML()}</div><div class="line"></div><div class="y-c"><b></b><span></span></div>`;
      document.body.appendChild(o);
      const bad=[];await Promise.all([...o.querySelectorAll('img')].map(async i=>{i.loading='eager';const id=i.closest('.bk-cell').dataset.cell;try{await i.decode()}catch(e){bad.push(id);i.remove()}}));
      // корінці без картинки лишаються з кольором; розміри ×K, щоб шрифти рендерились чітко
      const B=list.map(b=>{const c=o.querySelector(`[data-cell="${CSS.escape(b.id)}"]`);c.classList.remove('face');
        return{b,c,box:c.querySelector('.bk-box'),bk:c.querySelector('.bk'),sw:SW(b),fw:FW(b),h:SH(b),t:TILT(b)}});
      B.forEach(x=>{x.c.style.zoom=K;x.bk.style.transformOrigin=x.t<0?'100% 100%':'0 100%'});
      const cl=v=>Math.max(0,Math.min(1,v)),ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,lerp=(a,b,t)=>a+(b-a)*t,land=t=>t<.72?(t/.72)**2:1-.035*Math.sin((t-.72)/.28*Math.PI);
      const GAP=3,IN=1.7,D=1.0,T1=IN+.4,N=B.length,T2=T1+N*D,END=T2+2.0;
      const month=s=>new Date(s).toLocaleDateString('uk-UA',{month:'long',timeZone:'UTC'});
      // книжка i: 0 — корінець, 1 — обкладинка
      const Q=(i,t)=>{const a=T1+i*D;return ease(cl((t-a)/.5))*(1-ease(cl((t-a-D)/.5)))};
      const lay=t=>{let x=0;return B.map((k,i)=>{const q=Q(i,t),tl=k.t*(1-q),ex=Math.abs(Math.sin(tl*Math.PI/180))*k.h,w=lerp(k.sw,k.fw,q);
        const L=x+(k.t<0?ex:0);x+=w+ex+GAP;return{q,w,L,tl,mid:L+w/2,end:x}})};
      window.setT=t=>{
        const l=lay(t),tot=l[N-1].end*K,fit=Math.min(1,952/(lay(0)[N-1].end*K));
        const zoom=ease(cl((t-T1+.1)/.7))*(1-ease(cl((t-T2)/.9))),s=lerp(fit,1,zoom);
        const f=cl((t-T1)/(N*D))*N,i=Math.min(N-1,Math.floor(f)),u=ease(cl((f-i)/.5)),mid=i?lerp(l[i-1].mid,l[i].mid,u):l[0].mid;
        const left=lerp((1080-tot*s)/2,540-mid*K*s,zoom);
        o.querySelector('.cam').style.transform=`translateX(${left}px) scale(${s})`;
        B.forEach((k,j)=>{const a=cl((t-.1-j*.11)/.5),p=l[j];k.c.style.left=p.L+'px';k.c.style.width=p.w+'px';k.c.style.opacity=a>0?1:0;
          k.c.style.transform=`translateY(${-(1-land(a))*420}px)`;k.c.style.zIndex=p.q>.02?5:1;
          k.bk.style.transform=`rotate(${p.tl}deg)`;
          k.box.style.transform=`translateZ(${lerp(-k.fw/2,-k.sw/2,p.q)}px) rotateY(${90*(1-p.q)}deg)`});
        const on=t>=T1+.12&&t<T2+.1,cnt=t<T1?0:Math.min(N,i+1),cur=B[i].b;
        const word=n=>n%10===1&&n%100!==11?'книжка':n%10>1&&n%10<5&&(n%100<10||n%100>20)?'книжки':'книжок';
        const sm=o.querySelector('.y-n'),big=o.querySelector('.y-big');
        sm.textContent=`${Math.max(1,cnt)} ${word(Math.max(1,cnt))}`;sm.style.opacity=cl(zoom*3-2);big.style.opacity=cl(1-zoom*3);
        big.textContent=t<(T1+T2)/2?`Прочитала\nу ${YEAR}`:`${N}\n${word(N)}`;
        o.querySelector('.y-m').textContent=on?month(cur.readSort):'';
        const cap=o.querySelector('.y-c');cap.style.opacity=on?Math.min(cl((f-i-.1)/.2),t<T2?1:0):0;
        const tt=short(cur.title).match(/^[^?.:]*\?(?=\s)|^[^.:]+/)[0];
        const h=cap.firstChild;h.textContent=tt;h.style.fontSize='';if(h.scrollWidth>952)h.style.fontSize=42*952/h.scrollWidth+'px';cap.lastChild.textContent=cur.author;};
      await document.fonts.ready;setT(3);await new Promise(r=>setTimeout(r,400));
      return{END,bad,books:list.map(b=>b.title+' | '+b.readLabel)}},YEAR);
    return{p,info}};
  const pg=await Promise.all(Array.from({length:ONLY?1:W},open)),{info}=pg[0];
  const n=Math.round(info.END*FPS),list=ONLY?ONLY.split(',').map(s=>Math.round(s*FPS)):[...Array(n).keys()];
  await Promise.all(pg.map(async({p},w)=>{for(let k=w;k<list.length;k+=pg.length){await p.evaluate(t=>setT(t),list[k]/FPS);await p.screenshot({path:path.join(OUT,String(list[k]).padStart(5,'0')+'.png')})}}));
  console.log('кадрів',list.length,'· без обкладинки:',info.bad,'\n'+info.books.join('\n'));await b.close();
})();
