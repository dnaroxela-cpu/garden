// Підсумки року, «сад за темами»: справжня сторінка «Сад» (#garden) у квадратному вікні Safari на майже білому тлі, теми перемикаються — видно форму кожної.
// Сторінка 784×728 у масштабі 1.25 → вікно 980×980 (з панеллю Safari) на слайді 1080×1350, 60 к/с, у петлю. Системний список тем Chromium у кадр не потрапляє,
// тож він намальований поверх сторінки таким, як у macOS (пункти — зі справжнього #tagsel).
// node carousel/render-year-garden-tags.js <тека кадрів>   → JPG-кадри й frame.png (вікно); JOBS=4 процеси; EVERY=30 — швидка чернетка; SITE=<тека docs>
// ffmpeg -framerate 60 -i <тека>/%05d.jpg -loop 1 -framerate 60 -i <тека>/frame.png -filter_complex \
//   "[0]pad=1080:1350:50:255:0xF7F6F3[a];[a][1]overlay=shortest=1,scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p" … → out/year/garden-tags.mp4
require('./year-window')(__filename,'#garden',async({p,m,box,move,rest,down,pick,settle,start})=>{
  // вибрати тему, далі курсор відходить убік, щоб не затуляти форму
  const tag=async(v,hold,away=[640,250])=>{await pick('#tagsel',v);await rest(.35);await move(.7,away,14);await rest(hold)};
  await rest(.5);
  await tag('curiosity',1.0);
  await move(.8,'World Brain',12);await rest(.7);await down(true);await rest(.1);{const a=[...m()];await move(.9,[a[0]+95,a[1]-20],-20);await rest(.3)}await down(false);await rest(.9);
  await tag('taste',1.9);
  await tag('artificialintelligence',1.9,[620,300]);
  await tag('ontology',1.9);
  await tag('ideation',1.9,[630,290]);
  await tag('education',2.3);
  await move(.8,await box('#gmap-x'),-14);await rest(.2);await p.evaluate(()=>document.querySelector('#gmap-x').click());await p.waitForTimeout(80);await rest(.3);
  await move(.9,start,10,true);
});
