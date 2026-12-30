// Підсумки року, «полиця і статті»: справжня Полиця у квадратному вікні Safari — корінці повертаються обкладинками, далі режим «картками», вкладка «статті» й одна відкрита стаття; у петлю.
// node carousel/render-year-shelf-tabs.js <тека кадрів>   (JOBS, EVERY, SITE і команда ffmpeg — як у render-year-garden-tags.js) → out/year/shelf-tabs.mp4
// Обкладинки з carousel/covers/<id книжки>.jpg стоять замість b.cover (частина адрес із хмари недоступна).
const fs=require('fs'), path=require('path');
const DIR=path.join(__dirname,'covers'), COVERS=Object.fromEntries((fs.existsSync(DIR)?fs.readdirSync(DIR):[]).filter(f=>/\.jpg$/.test(f)).map(f=>[f.slice(0,-4),'data:image/jpeg;base64,'+fs.readFileSync(path.join(DIR,f)).toString('base64')]));
require('./year-window')(__filename,'#shelf',async({p,box,move,rest,pick,click,scroll,settle,marks,time})=>{
  const start=[640,215], ROW='#t-books .bs-row', cell=id=>box(`.bk-cell[data-cell^="${id}"]`,.5,.45);
  await p.evaluate(C=>{BOOKS.forEach(b=>{if(C[b.id])b.cover=C[b.id]});bsActive=null;arrange='shelf';renderBooks()},COVERS); await settle();
  await p.evaluate(()=>{for(let i=0;i<90;i++)__tick(1000/60)});
  // справа наліво: згорнута праворуч книжка не зсуває тих, що лівіше
  const flip=async(id,hold=1)=>{await move(.75,()=>cell(id),10);await rest(hold);const a=await p.evaluate(()=>bsActive);if(!a||!a.startsWith(id))console.error('повернулась не та книжка:',id,a)};
  await move(.02,start);
  await rest(.6);
  await move(.6,[392,245],8);
  await scroll(620,1.5,ROW);
  await flip('the-year'); await flip('the-university'); await flip('the-ignorant');
  await move(.5,[430,240],-8);
  await scroll(800,1.6,ROW);
  await flip('wonderstruck'); await flip('awe'); await flip('the-order'); await flip('wait-what'); await flip('thumbelina');
  await move(.45,[(await cell('thumbelina'))[0]+8,668],0);   // спершу вниз під полицю, щоб не зачепити сусідні корінці
  await pick('#arrsel','cards'); await rest(.5);
  await move(.6,[520,400],8); await scroll(490,1.3); await rest(.5); await scroll(470,1.3); await rest(.5); await scroll(465,1.3); await rest(.8);
  await scroll(-1500,1.5); await rest(.2);
  await move(.8,await box('[data-tab="articles"]'),-12); await rest(.12); await click(); marks.push('статті '+time()); await rest(.7);
  const art=i=>box(`#t-articles .acard:nth-child(${i}) .acover`,.5,.4);
  await move(.6,await art(1),10); await rest(.35); await move(.5,await art(2),8); await rest(.3); await move(.5,await art(3),8); await rest(.35);
  await scroll(487,1.4); await move(.5,await art(5),-8); await rest(.5);
  await scroll(487,1.4); await rest(.6);
  await scroll(-1200,1.4); await rest(.2);
  await move(.6,await art(2),-10); await rest(.25); await click(); marks.push('стаття '+time()); await rest(2.6);
  await move(.7,await box('.pane-x'),-12); await rest(.15); await click(); await rest(.7);
  await move(.8,await box('[data-tab="books"]'),-12); await rest(.12); await click(); await rest(.5);
  await p.evaluate(()=>{bsActive=null}); await pick('#arrsel','shelf'); await rest(.4);
  await move(.9,start,12); await rest(.3);
});
