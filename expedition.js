import {setup,applyAction,viewFor} from './rules.js';
const catalog=viewFor(setup(['solo']),'solo').minigames;
const $=s=>document.querySelector(s);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function initExpedition({art,show,audioStart,sfx,prefs,classic}){
 let book={stars:Array(15).fill(0),best:0,tours:0};
 try{const b=JSON.parse(localStorage.getItem('murmel-expedition')||'null');if(b){book.stars=Array.from({length:15},(_,i)=>clamp(Number(b.stars?.[i])||0,0,3));book.best=clamp(Number(b.best)||0,0,1e7);book.tours=clamp(Number(b.tours)||0,0,1e7)}}catch{}
 let state=null,phase='idle',paused=false,mode='solo',difficulty=1,order=[],step=0,lives=3,total=0,last=0,count=0,selected=0,finished=false;
 let input={x:195,y:280,down:false,tap:false,up:false},pid=null;
 const root=document.createElement('section');root.id='expedition';root.className='screen';root.hidden=true;
 root.innerHTML='<div class="ex-backdrop"></div><header class="ex-head"><button id="ex-back" class="ex-small">Menü</button><div><small id="ex-kicker">DAS SAASTAL ENTDECKEN</small><b id="ex-title">15 Abenteuer</b></div><button id="ex-pause" class="ex-small" hidden>Pause</button></header><div id="ex-library"><div class="ex-library-intro"><p>Ein Tal. Fünfzehn Abenteuer.</p><span>Wähle dein Spiel. Alle sind freigeschaltet.</span></div><div id="ex-levels" class="ex-levels"><button data-level="1" aria-pressed="true">Entdecker</button><button data-level="2" aria-pressed="false">Bergprofi</button><button data-level="3" aria-pressed="false">Gipfelstürmer</button></div><div id="ex-cards"></div><button id="ex-classic" class="secondary">Bonus: der ursprüngliche Murmeli-Sprung</button><p class="ex-local">Sterne und Rekorde bleiben auf diesem Gerät.</p></div><div id="ex-play" hidden><div class="ex-status"><span id="ex-progress"></span><span id="ex-time"></span></div><div class="ex-meter"><i id="ex-meter-fill"></i></div><div class="ex-board"><canvas id="ex-canvas" width="780" height="1120" aria-label="Minigame-Spielfeld"></canvas><div id="ex-notice" aria-live="polite"></div></div><footer class="ex-footer"><strong id="ex-instruction"></strong><span id="ex-footnote"></span></footer></div><div id="ex-overlay" hidden></div>';
 $('#app').insertBefore(root,$('#modal'));
 const cvs=$('#ex-canvas'),ctx=cvs.getContext('2d');
 const overlay=$('#ex-overlay');
 function save(){try{localStorage.setItem('murmel-expedition',JSON.stringify(book))}catch{}updateMenu()}
 function updateMenu(){const b=$('#menu-best');b.textContent=book.stars.reduce((a,b)=>a+b,0)+'/45';const p=b.parentElement;p.firstChild.textContent='DEINE STERNE ';}
 window.addEventListener('murmel-menu',updateMenu);
 function resetInput(){input={x:195,y:280,down:false,tap:false,up:false};pid=null}
 function back(){phase='idle';paused=false;state=null;overlay.hidden=true;resetInput();show('menu');updateMenu()}
 function library(){audioStart();paused=false;document.querySelectorAll('[data-level]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.level)===difficulty)));phase='library';state=null;show('expedition');overlay.hidden=true;$('#ex-library').hidden=false;$('#ex-play').hidden=true;$('#ex-pause').hidden=true;$('#ex-title').textContent='15 Abenteuer';$('#ex-kicker').textContent='DEINE STERNE: '+book.stars.reduce((a,b)=>a+b,0)+' / 45';cards()}
 function cards(){
  const grid=$('#ex-cards');grid.replaceChildren();
  catalog.forEach(d=>{
   const b=document.createElement('button');b.className='ex-card';b.dataset.game=d.id;
   b.innerHTML='<canvas width="234" height="180" aria-hidden="true"></canvas><span class="ex-card-number">'+String(d.id+1).padStart(2,'0')+'</span><div><small>'+d.genre+'</small><b>'+d.name+'</b><span class="ex-stars" aria-label="'+book.stars[d.id]+' von 3 Sternen">'+stars(book.stars[d.id])+'</span></div>';
   grid.append(b);const c=b.querySelector('canvas').getContext('2d');c.scale(.6,.6);c.translate(0,-150);render(c,viewFor(newGame(d.id),'solo'),art,0,true);
   b.onclick=()=>{mode='solo';selected=d.id;total=0;prepare(d.id)};
  });
 }
 function stars(n){return '★'.repeat(n)+'☆'.repeat(3-n)}
 function newGame(id){return applyAction(setup(['solo']),'solo',{type:'expedition',game:id,difficulty,seed:(Math.floor(Math.random()*4294967295))>>>0})}
 function tour(){audioStart();mode='tour';order=[...Array(15).keys()];for(let n=14;n>0;n--){const j=Math.floor(Math.random()*(n+1));[order[n],order[j]]=[order[j],order[n]]}step=0;lives=3;total=0;prepare(order[0])}
 function prepare(id){
  selected=id;state=newGame(id);phase='intro';paused=false;finished=false;resetInput();show('expedition');
  $('#ex-library').hidden=true;$('#ex-play').hidden=false;$('#ex-pause').hidden=true;
  const d=catalog[id];$('#ex-title').textContent=d.name;$('#ex-kicker').textContent=mode==='tour'?'ABENTEUER '+(step+1)+' / 15 · '+lives+' LEBEN':d.genre.toUpperCase()+' · '+['','ENTDECKER','BERGPROFI','GIPFELSTÜRMER'][difficulty];
  $('#ex-instruction').textContent=d.hint;$('#ex-footnote').textContent=d.goalText;
  modal('<span class="ex-label">'+d.genre+' · '+d.seconds+' Sekunden</span><h2>'+d.name+'</h2><p>'+d.hint+'</p><div class="ex-goal">'+d.goalText+'</div><button class="primary" id="ex-go">Los geht’s</button><button class="ex-text" id="ex-choose">Andere Abenteuer</button>');
  $('#ex-go').onclick=()=>{audioStart();overlay.hidden=true;phase='countdown';count=2.5;resetInput();$('#ex-pause').hidden=false};
  $('#ex-choose').onclick=library;draw();
 }
 function modal(html){overlay.innerHTML='<div class="ex-panel">'+html+'</div>';overlay.hidden=false}
 function results(){
  if(finished)return;finished=true;phase='result';resetInput();$('#ex-pause').hidden=true;
  const n=state.won?clamp(3-Math.floor(state.mistakes/2),1,3):0;
  book.stars[selected]=Math.max(book.stars[selected],n);total+=state.score;if(mode==='tour'&&!state.won)lives--;save();sfx(state.won?'perfect':'miss');
  const end=mode==='tour'&&(lives<=0||step===14);
  if(end){book.best=Math.max(book.best,total);if(step===14)book.tours++;save()}
  modal('<span class="ex-label">'+(end?'DEINE ABENTEUER-TOUR':catalog[selected].name)+'</span><div class="ex-result-stars">'+stars(n)+'</div><h2>'+(state.won?'Sauber gemacht!':'Noch ein Versuch?')+'</h2><p>'+(state.won?'Ziel erreicht.':state.t>=state.limit?'Die Zeit ist um. Beim nächsten Mal klappt’s.':state.message||'Übe den richtigen Moment.')+'</p><div class="ex-result-score">'+(mode==='tour'?total:state.score).toLocaleString('de-CH')+'<small>PUNKTE'+(mode==='tour'?' · '+(step+1)+' / 15 ABENTEUER':'')+'</small></div>'+(mode==='tour'&&!end?'<p>'+lives+' Tour-Leben übrig</p><button id="ex-next" class="primary">Nächstes Abenteuer</button>':'<button id="ex-retry" class="primary">'+(mode==='tour'?'Neue Abenteuer-Tour':'Noch einmal spielen')+'</button>')+'<button id="ex-all" class="secondary">Alle 15 Minigames</button><button id="ex-home" class="ex-text">Zum Hauptmenü</button>');
  if($('#ex-next'))$('#ex-next').onclick=()=>{step++;difficulty=Math.min(3,1+Math.floor(step/5));prepare(order[step])};
  if($('#ex-retry'))$('#ex-retry').onclick=()=>{if(mode==='tour'){difficulty=1;tour()}else prepare(selected)};
  $('#ex-all').onclick=library;$('#ex-home').onclick=back;
 }
 function pause(){if(!['playing','countdown'].includes(phase)||paused)return;paused=true;resetInput();
  modal('<span class="ex-label">KURZ DURCHATMEN</span><h2>Dein Murmeli wartet.</h2><p>Die Uhr steht still.</p><button id="ex-resume" class="primary">Weiterspielen</button><button id="ex-exit" class="secondary">Zur Minigame-Auswahl</button>');
  $('#ex-resume').onclick=()=>{paused=false;overlay.hidden=true;resetInput();audioStart()};
  $('#ex-exit').onclick=()=>{paused=false;library()};
 }
 $('#ex-back').onclick=()=>{if(['playing','countdown'].includes(phase))pause();else back()};
 $('#ex-pause').onclick=pause;$('#ex-classic').onclick=()=>{phase='idle';classic(false)};
 document.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{difficulty=Number(b.dataset.level);document.querySelectorAll('[data-level]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});
 function point(e){const r=cvs.getBoundingClientRect(),scale=Math.min(r.width/390,r.height/560);return {x:clamp((e.clientX-r.left-(r.width-390*scale)/2)/scale,0,390),y:clamp((e.clientY-r.top-(r.height-560*scale)/2)/scale,0,560)}}
 cvs.addEventListener('pointerdown',e=>{if(phase!=='playing'||paused||pid!==null)return;e.preventDefault();pid=e.pointerId;cvs.setPointerCapture(pid);input={...point(e),down:true,tap:true,up:false}});
 cvs.addEventListener('pointermove',e=>{if(e.pointerId===pid){e.preventDefault();Object.assign(input,point(e))}});
 cvs.addEventListener('pointerup',e=>{if(e.pointerId!==pid)return;e.preventDefault();Object.assign(input,point(e),{down:false,up:true});pid=null});
 cvs.addEventListener('pointercancel',resetInput);cvs.addEventListener('lostpointercapture',()=>{if(pid!==null)resetInput()});
 cvs.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});window.addEventListener('blur',pause);
 document.addEventListener('keydown',e=>{
  if(root.hidden||!['playing','countdown'].includes(phase))return;
  if(e.code==='Escape'){pause();return}
  if(paused||e.repeat)return;
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)){e.preventDefault();input.down=true;input.tap=true;input.x=e.code==='ArrowLeft'?90:e.code==='ArrowRight'?300:195;input.y=e.code==='ArrowDown'?480:250}
 });
 document.addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)){input.down=false;input.up=true}});
 function draw(){
  if(!state)return;ctx.setTransform(2,0,0,2,0,0);render(ctx,viewFor(state,'solo'),art,prefs.motion?state.t:0);
  const d=catalog[state.id];$('#ex-progress').textContent=Math.min(d.goal,Math.floor(state.progress))+' / '+d.goal+' · '+(state.id===5?'Paare':state.id===13?state.moves+' Züge':'Ziel');
  $('#ex-time').textContent=Math.max(0,Math.ceil(state.limit-state.t))+' s';$('#ex-meter-fill').style.width=Math.min(100,state.progress/state.goal*100)+'%';
  $('#ex-notice').textContent=phase==='countdown'?Math.ceil(count):state.flash>0?state.message:'';
  $('#ex-notice').classList.toggle('countdown',phase==='countdown');
  if(state.id===9)$('#ex-instruction').textContent=state.t<state.showUntil?'Zuerst gut hinsehen …':'Jetzt die Sterne in derselben Reihenfolge antippen.';
  if(phase==='playing')$('#ex-footnote').textContent=d.goalText+(state.id===5||state.id===13?'':' · '+Math.max(0,([3,7].includes(state.id)?1:6-difficulty)-state.mistakes)+' Versuche');
 }
 function frame(ms){
  const dt=Math.min(.04,(ms-last)/1000||.016);last=ms;
  if(state&&!root.hidden){
   if(!paused&&phase==='countdown'){count-=dt;if(count<=0){phase='playing';resetInput()}}
   if(!paused&&phase==='playing'){
    const old=state.progress,errors=state.mistakes;
    state=applyAction(state,'solo',{type:'frame',dt,seq:state.seq,input:{...input}});
    input.tap=false;input.up=false;
    if(state.progress>old&&state.id!==3)sfx('land');if(state.mistakes>errors)sfx('miss');
    if(state.over)results();
   }
   draw();
  }
  requestAnimationFrame(frame);
 }
 requestAnimationFrame(frame);updateMenu();
 if(new URLSearchParams(location.search).has('debug'))window.expeditionDebug={catalog,launch:(id,d=1)=>{difficulty=d;mode='solo';prepare(id)},state:()=>structuredClone(state),phase:()=>phase,book:()=>structuredClone(book),tour,draw};
 $('#records-open').onclick=()=>{
  phase='records';show('expedition');$('#ex-library').hidden=true;$('#ex-play').hidden=true;$('#ex-pause').hidden=true;$('#ex-title').textContent='Deine Gipfelmomente';
  modal('<span class="ex-label">DEINE ABENTEUER-SAMMLUNG</span><h2>'+book.stars.reduce((a,b)=>a+b,0)+' von 45 Sternen</h2><p>'+book.stars.filter(n=>n>0).length+' von 15 Minigames gemeistert.</p><div class="ex-result-score">'+book.best.toLocaleString('de-CH')+'<small>BESTE ABENTEUER-TOUR</small></div><p>'+book.tours+' Touren bis zum letzten Abenteuer gespielt.</p><button id="ex-record-close" class="primary">Zum Hauptmenü</button><p class="ex-local">Auf diesem Gerät gespeichert.</p>');
  $('#ex-record-close').onclick=back;
 };
 return {tour:()=>{difficulty=1;tour()},library};
}

function render(c,s,art,time=0,thumb=false){
 const d=catalog[s.id],theme=d.theme;
 c.save();c.clearRect(0,0,390,560);
 if(art.background){const im=art.background,scale=Math.max(390/im.width,560/im.height);c.drawImage(im,(390-im.width*scale)/2,(560-im.height*scale)/2,im.width*scale,im.height*scale)}
 const colors={snow:'#cce7ee',ice:'#84bccf',meadow:'#28604a',sky:'#618b9c',lake:'#307c88',night:'#0d2448',rock:'#665c52'};
 c.fillStyle=colors[theme];c.globalAlpha=theme==='night'?.9:.36;c.fillRect(0,0,390,560);c.globalAlpha=1;
 const grad=c.createLinearGradient(0,0,0,560);grad.addColorStop(0,'#12354410');grad.addColorStop(1,'#102c4077');c.fillStyle=grad;c.fillRect(0,0,390,560);
 function text(t,x,y,size=18,col='#fff7e8'){c.fillStyle=col;c.font='700 '+size+'px Arial';c.textAlign='center';c.fillText(t,x,y)}
 function line(pts,col,w=3){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke()}
 function ellipse(x,y,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill()}
 function box(x,y,w,h,color,r=12){c.fillStyle='#081e3038';c.beginPath();c.roundRect(x+3,y+6,w,h,r);c.fill();const g=c.createLinearGradient(x,y,x+w,y+h);g.addColorStop(0,color);g.addColorStop(1,color==='#fff1cd'?'#d2ad6c':'#183b46');c.fillStyle=g;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();c.strokeStyle='#ffffff65';c.lineWidth=1;c.stroke()}
 function hero(x,y,size=84){if(art.hero){const im=art.hero;c.drawImage(im,x-size/2,y-size,size,size)}}
 function rock(x,y,w=90){if(art.rock){const im=art.rock;c.drawImage(im,x-w/2,y-10,w,w*im.height/im.width)}else box(x-w/2,y,w,30,'#879c91')}
 function carrot(x,y,scale=1){c.save();c.translate(x,y);c.scale(scale,scale);line([[0,-14],[-9,-29]],'#77b554',5);line([[0,-14],[5,-33]],'#aac773',5);const g=c.createLinearGradient(-12,0,12,0);g.addColorStop(0,'#ffdb82');g.addColorStop(1,'#e66f31');c.fillStyle=g;c.beginPath();c.moveTo(-13,-15);c.quadraticCurveTo(0,-23,13,-15);c.lineTo(0,26);c.closePath();c.fill();line([[-5,-4],[5,-1]],'#a64b2977',2);c.restore()}
 function star(x,y,r,col='#ffd17a'){c.fillStyle=col;c.beginPath();for(let j=0;j<10;j++){const a=j*Math.PI/5-Math.PI/2,rr=j%2?r*.43:r;c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fill()}
 function motif(k,x,y){if(k===0)carrot(x,y);if(k===1)hero(x,y+30,65);if(k===2)star(x,y,27);if(k===3){line([[x-25,y+20],[x,y-25],[x+25,y+20]],'#c9edf0',8);line([[x-8,y-7],[x,y-22],[x+8,y-7]],'#fff',6)}if(k===4){ellipse(x,y,26,26,'#e8b35c');ellipse(x-8,y-7,7,7,'#fff5bc')}if(k===5){box(x-23,y-25,46,50,'#cf8152',8);line([[x-15,y-25],[x-15,y-36],[x+15,y-36],[x+15,y-25]],'#ead4a1',5)}}
 if(theme==='snow'||theme==='ice'){c.fillStyle='#d4edf0bb';c.beginPath();c.moveTo(30,100);c.lineTo(280,100);c.lineTo(440,560);c.lineTo(-20,560);c.fill();for(let j=0;j<10;j++){const yy=(j*74+time*45)%560;line([[45,yy],[50,yy+12]],'#ffffff90',2);line([[320,yy+20],[325,yy+32]],'#ffffff90',2)}}
 if(theme==='night')for(let j=0;j<28;j++)star((j*137)%390,(j*71)%450,1.4+(j%3)*.4,'#fff7d9');
 switch(s.id){
 case 0:
  line([[34,80],[35,560]],'#e35f4a',3);line([[355,80],[355,560]],'#e35f4a',3);
  for(const o of s.items){if(o.kind==='gate'){line([[o.x-45,o.y+35],[o.x-45,o.y-15]],'#aa7044',4);line([[o.x+45,o.y+35],[o.x+45,o.y-15]],'#aa7044',4);c.fillStyle='#ffd17a';c.fillRect(o.x-45,o.y-15,90,18)}else rock(o.x,o.y,60)}
  if(thumb){rock(90,300,65);box(220,200,90,20,'#ffc76b')}
  line([[s.x-19,435],[s.x-19,490]],'#a7472d',7);line([[s.x+19,435],[s.x+19,490]],'#a7472d',7);hero(s.x,460,92);break;
 case 1:
  for(const o of s.items)o.kind==='carrot'?carrot(o.x,o.y):rock(o.x,o.y,45);
  if(thumb){carrot(90,210,1.3);carrot(270,320,1.1)}
  hero(s.x,475,96);box(s.x-47,445,94,50,'#c18a4d',10);for(let j=0;j<5;j++)line([[s.x-35+j*17,450],[s.x-35+j*17,487]],'#f3c880',3);break;
 case 2:
  line(s.nodes.map(n=>[n.x,n.y]),'#173b53aa',60-s.difficulty*6);line(s.nodes.map(n=>[n.x,n.y]),'#c3f1ed',38-s.difficulty*4);
  s.nodes.forEach((n,j)=>{ellipse(n.x,n.y,16,16,j<s.progress?'#759e63':j===s.progress?'#ffd17a':'#fff9');text(j===0?'S':j===8?'Z':String(j+1),n.x,n.y+6,15,'#203f48')});
  if(s.started)hero(s.x,s.y+10,50);else hero(s.nodes[0].x-30,525,70);break;
 case 3:{
  line([[10,390],[195,420],[380,390]],'#c1a26e',7);line([[10,340],[195,370],[380,340]],'#eee2ba99',3);
  rock(15,395,90);rock(375,395,90);hero(s.x,405,100);
  box(40,70,310,35,'#406274');box(42+(s.x-50)/290*280,73,25,29,'#ffca79',7);text('LINKS HALTEN',88,510,13);text('RECHTS HALTEN',294,510,13);break}
 case 4:
  hero(s.x,s.y+43,100);c.strokeStyle='#ffdb8c';c.lineWidth=4;
  for(const [x,y,a,b] of [[140,220,1,1],[250,220,-1,1],[140,330,1,-1],[250,330,-1,-1]])line([[x+a*20,y],[x,y],[x,y+b*20]],'#ffdb8c',4);
  ellipse(195,477,34,34,'#fff3de');ellipse(195,477,25,25,'#b76f4f');text('FOTO',195,483,13);break;
 case 5:
  for(let j=0;j<12;j++){let x=70+j%3*125,y=105+Math.floor(j/3)*105;box(x-47,y-43,94,86,s.matched.includes(j)?'#769d74':s.cards[j]>=0?'#fff1cd':'#326b78');
   if(s.cards[j]>=0)motif(s.cards[j],x,y);else{line([[x-18,y+13],[x,y-17],[x+18,y+13]],'#b7e0d5',3);text('M',x,y+9,17,'#fff7dd')}}break;
 case 6:
  line([[0,95],[390,95]],'#172c39',6);line([[s.x,95],[s.x,210]],'#c4d9dc',6);
  box(s.x-50,205,100,80,'#cf6449',17);box(s.x-40,216,80,35,'#a9d3d4',9);hero(s.x,251,36);
  rock(195,400,260);box(135,340,120,65,'#d8c39c');text('STATION',195,379,14,'#203b3f');
  line([[166,300],[166,328],[224,328],[224,300]],'#ffe49f',4);break;
 case 7:
  rock(195,495,260);s.blocks.forEach((b,j)=>box(b.x-b.w/2,465-j*44,b.w,40,j%2?'#96aaa0':'#c8b592',6));
  box(s.x-s.width/2,465-s.blocks.length*44,s.width,40,'#e2bf7a',6);text('TIPPE ZUM ABLEGEN',195,65,14);break;
 case 8:
  line([[0,460],[390,460]],'#f7f0db',12);
  for(const o of s.items)o.kind==='rock'?rock(o.x,435,65):box(o.x-35,345,110,43,'#897055',9);
  if(thumb){rock(270,435,65);box(200,345,110,43,'#897055')}
  hero(95,s.y,s.duck?48:92);text('OBEN TIPPEN: SPRINGEN',195,85,13);text('UNTEN HALTEN: DUCKEN',195,525,13);break;
 case 9:
  for(let j=0;j<4;j++){let x=105+j%2*180,y=195+Math.floor(j/2)*190;box(x-70,y-70,140,140,s.flashPad===j?'#eabd6c':'#315570',28);star(x,y,42,s.flashPad===j?'#fff4c6':['#b9dcdb','#e7b294','#ddca82','#b7afd8'][j]);text(String(j+1),x,y+7,20,'#1c3a49')}
  text(s.t<s.showUntil?'HINSEHEN':'DU BIST DRAN',195,72,17);break;
 case 10:
  box(25,390,145,125,'#b88856',20);box(220,390,145,125,'#638c77',20);text('PROVIANT',98,540,14);text('AUSRÜSTUNG',292,540,14);
  carrot(98,450);motif(5,292,450);if(s.kind===0)carrot(s.x,s.y,1.7);else motif(5,s.x,s.y);break;
 case 11:
  box(30,30,330,470,'#817f70',30);s.holds.slice(Math.max(0,s.progress-2),s.progress+4).forEach((h,j)=>{const active=h===s.holds[s.progress];ellipse(h.x,h.y,active?29:19,17,active?'#ffd17a':'#c2c5b599');if(active)text('GRIFF',h.x,h.y-32,13)});
  const h=s.holds[Math.max(0,s.progress-1)];line([[195,550],[h.x,h.y+45]],'#e6b36a',4);hero(h.x,h.y+70,88);break;
 case 12:
  for(const x of [100,290]){line([[x,30],[x,470]],'#eedfbb35',65);ellipse(x,450,42,42,'#e4bf6d');ellipse(x,450,33,33,'#244356')}
  s.items.filter(o=>!o.done).forEach(o=>{ellipse(o.lane?290:100,o.y,23,23,'#f4deac');text('♪',o.lane?290:100,o.y+8,28,'#33594d')});
  if(thumb){ellipse(100,240,23,23,'#f4deac');ellipse(290,330,23,23,'#f4deac')}
  text('LINKS',100,525,14);text('RECHTS',290,525,14);break;
 case 13:
  box(20,90,350,350,'#42778a',18);s.tiles.forEach((n,j)=>{if(n){let x=30+j%3*110,y=100+Math.floor(j/3)*110;box(x+3,y+3,104,104,'#c7e8e8',10);line([[x+8,y+87],[x+45,y+35],[x+90,y+87]],'#fff9',5);text(n,x+55,y+66,36,'#29566a')}});
  text('1  2  3   /   4  5  6   /   7  8  FREI',195,485,16);break;
 case 14:{
  rock(65,465,100);rock(s.target.x,s.target.y+30,85);hero(65,470,76);hero(s.target.x,s.target.y+27,65);
  if(s.aim){const vx=clamp((65-s.aim.x)*5,55,480),vy=clamp((465-s.aim.y)*5,-650,-70);for(let j=1;j<21;j++){let t=j*.055,px=65+vx*t,py=465+vy*t+220*t*t;if(px<390&&py<550)ellipse(px,py,2.5,2.5,'#ffe1a0')}line([[65,465],[s.aim.x,s.aim.y]],'#e8be7e',3)}
  if(s.shot){line([[65,465],[s.shot.x,s.shot.y]],'#e5c18a',3);ellipse(s.shot.x,s.shot.y,13,13,'#f3d79c');ellipse(s.shot.x,s.shot.y,8,8,'#5d756c')}
  text('ZIEHEN & LOSLASSEN',195,75,14);break}
 }
 if(!thumb&&s.flash>0&&s.message.includes('!')){c.strokeStyle=s.message.includes('verpasst')?'#e88e75':'#ffe1a0';c.lineWidth=3;c.strokeRect(2,2,386,556)}
 c.restore();
}
