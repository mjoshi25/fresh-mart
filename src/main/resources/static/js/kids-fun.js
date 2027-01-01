(() => {
'use strict';
const $ = (id) => document.getElementById(id);
const games = {memory:'Fruit Memory',count:'Count the Fruits',sort:'Fruit or Veggie?',guess:'Guess the Fruit'};
const area=$('kids-play-area'), content=$('kids-game-content'), title=$('kids-game-title'), feedback=$('kids-feedback'), score=$('kids-score');
let stars=0, memoryOpen=[], memoryMatched=[], memoryBusy=false, guessIndex=0, sortItem=null;
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
function say(s){if(feedback)feedback.textContent=s;}
function award(s){stars++;if(score)score.textContent=`⭐ Stars: ${stars}`;say(s);}
function button(label,fn,cls='kids-option'){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;}
function startGame(key){
 if(!games[key]||!area||!content||!title||!feedback||!score)return;
 area.hidden=false;area.style.display='block';title.textContent=games[key];content.replaceChildren();say('You can do it!');score.textContent=`⭐ Stars: ${stars}`;
 if(key==='memory') memoryGame(); if(key==='count') countGame(); if(key==='sort') sortGame(); if(key==='guess') guessGame();
 area.scrollIntoView({behavior:'smooth',block:'nearest'});
}
function memoryGame(){
 memoryOpen=[];memoryMatched=[];memoryBusy=false;
 const fruits=shuffle(['🍎','🍌','🍇','🍊','🍎','🍌','🍇','🍊']);const grid=document.createElement('div');grid.className='kids-memory-grid';
 fruits.forEach((fruit,i)=>{const b=button('❔',()=>{if(memoryBusy||memoryMatched.includes(i)||memoryOpen.some(x=>x.i===i))return;b.textContent=fruit;b.classList.remove('is-hidden');memoryOpen.push({i,fruit,b});if(memoryOpen.length===2){const [a,c]=memoryOpen;if(a.fruit===c.fruit){memoryMatched.push(a.i,c.i);memoryOpen=[];award('Great match! ⭐');if(memoryMatched.length===fruits.length)say('Wonderful! You matched every fruit! 🎉');}else{memoryBusy=true;say('Try again!');setTimeout(()=>{[a,c].forEach(x=>{x.b.textContent='❔';x.b.classList.add('is-hidden');});memoryOpen=[];memoryBusy=false;},700);}}},'kids-memory-card is-hidden');grid.append(b);});
 content.append(grid);say('Tap two cards to find matching fruits.');
}
function countGame(){
 const n=2+Math.floor(Math.random()*5);const p=document.createElement('p');p.className='kids-prompt';p.textContent=`How many apples can you count? ${'🍎 '.repeat(n)}`;
 const choices=document.createElement('div');choices.className='kids-options';shuffle([...new Set([n,Math.max(1,n-1),Math.min(7,n+1),1+Math.floor(Math.random()*7)])]).slice(0,3).forEach(v=>choices.append(button(String(v),()=>v===n?award('That’s right! Excellent counting! 🌟'):say('Good try! Count again.'))));content.append(p,choices);
}
function sortGame(){
 const items=[{e:'🍌',n:'Banana',k:'fruit'},{e:'🥕',n:'Carrot',k:'veggie'},{e:'🍎',n:'Apple',k:'fruit'},{e:'🥦',n:'Broccoli',k:'veggie'},{e:'🍇',n:'Grapes',k:'fruit'},{e:'🍅',n:'Tomato',k:'veggie'}];sortItem=shuffle(items)[0];
 const p=document.createElement('p');p.className='kids-prompt';p.textContent=`Where does ${sortItem.e} ${sortItem.n} belong?`;const c=document.createElement('div');c.className='kids-options';
 c.append(button('🍎 Fruit basket',()=>check('fruit')),button('🥕 Vegetable basket',()=>check('veggie')));function check(k){if(k===sortItem.k){award(`Correct! ${sortItem.n} belongs there!`);c.replaceChildren(button('Next food →',sortGame));}else say('Almost! Have another try.');}content.append(p,c);
}
function guessGame(){
 const qs=[{e:'🍌',clue:'I am yellow and monkeys are often shown eating me.',a:'Banana',o:['Banana','Apple','Grapes']},{e:'🍉',clue:'I am green outside and red inside.',a:'Watermelon',o:['Orange','Watermelon','Pineapple']},{e:'🍍',clue:'I have a spiky crown and sweet golden inside.',a:'Pineapple',o:['Mango','Pineapple','Guava']},{e:'🍇',clue:'I grow in bunches and can be green or purple.',a:'Grapes',o:['Grapes','Papaya','Banana']}];const q=qs[guessIndex%qs.length];const p=document.createElement('p');p.className='kids-prompt';p.textContent=`${q.e} ${q.clue}`;const c=document.createElement('div');c.className='kids-options';shuffle(q.o).forEach(a=>c.append(button(a,()=>{if(a===q.a){award(`Yes! It is ${q.a}! 🎉`);guessIndex++;c.replaceChildren(button('Next clue →',guessGame));}else say('Nice try! Read the clue again.');})));content.append(p,c);
}
document.addEventListener('click',e=>{
 const card=e.target.closest('.kids-game-card[data-game]');if(card){e.preventDefault();startGame(card.dataset.game);return;}
 if(e.target.closest('#kids-close')){if(area){area.hidden=true;area.style.display='none';}content?.replaceChildren();return;}
});
/* Tracing is deliberately independent of the games so one game error cannot disable language practice. */
const canvas=$('kids-trace-canvas'), guide=$('kids-trace-guide');
if(canvas&&guide){
 const ctx=canvas.getContext('2d');
 const data={
 odia:{name:'ଓଡ଼ିଆ',chars:['ଅ','ଆ','ଇ','ଈ','ଉ','ଊ','ଋ','ଏ','ଐ','ଓ','ଔ','କ','ଖ','ଗ','ଘ','ଙ','ଚ','ଛ','ଜ','ଝ','ଞ','ଟ','ଠ','ଡ','ଢ','ଣ','ତ','ଥ','ଦ','ଧ','ନ','ପ','ଫ','ବ','ଭ','ମ','ଯ','ର','ଲ','ଳ','ଶ','ଷ','ସ','ହ']},
 english:{name:'English',chars:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('')},
 hindi:{name:'हिन्दी',chars:['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः','क','ख','ग','घ','ङ','च','छ','ज','झ','ञ','ट','ठ','ड','ढ','ण','त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व','श','ष','स','ह']},
 kannada:{name:'ಕನ್ನಡ',chars:['ಅ','ಆ','ಇ','ಈ','ಉ','ಊ','ಋ','ಎ','ಏ','ಐ','ಒ','ಓ','ಔ','ಅಂ','ಕ','ಖ','ಗ','ಘ','ಙ','ಚ','ಛ','ಜ','ಝ','ಞ','ಟ','ಠ','ಡ','ಢ','ಣ','ತ','ಥ','ದ','ಧ','ನ','ಪ','ಫ','ಬ','ಭ','ಮ','ಯ','ರ','ಲ','ವ','ಶ','ಷ','ಸ','ಹ']},
 telugu:{name:'తెలుగు',chars:['అ','ఆ','ఇ','ఈ','ఉ','ఊ','ఋ','ఎ','ఏ','ఐ','ఒ','ఓ','ఔ','అం','క','ఖ','గ','ఘ','ఙ','చ','ఛ','జ','ఝ','ఞ','ట','ఠ','డ','ఢ','ణ','త','థ','ద','ధ','న','ప','ఫ','బ','భ','మ','య','ర','ల','వ','శ','ష','స','హ']},
 marathi:{name:'मराठी',chars:['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः','क','ख','ग','घ','ङ','च','छ','ज','झ','ञ','ट','ठ','ड','ढ','ण','त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व','श','ष','स','ह']}
 };
 let lang='odia',idx=0,color='#176b3a',erase=false,down=false,last=null,scale=1;
 const msg=$('kids-trace-feedback'),langLabel=$('kids-trace-language'),progress=$('kids-trace-progress');
 function clear(){const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);down=false;last=null;}
 function render(){guide.textContent=data[lang].chars[idx];langLabel.textContent=data[lang].name+' tracing';progress.textContent=`Letter ${idx+1} of ${data[lang].chars.length}`;document.querySelectorAll('[data-language]').forEach(b=>{const active=b.dataset.language===lang;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});clear();if(msg)msg.textContent='Trace the big letter, then choose Next letter to continue!';}
 document.addEventListener('click',e=>{
  const lb=e.target.closest('[data-language]');if(lb){if(data[lb.dataset.language]){lang=lb.dataset.language;idx=0;render();}return;}
  const next=e.target.closest('#kids-trace-next');if(next){idx=(idx+1)%data[lang].chars.length;render();return;}
  const prev=e.target.closest('#kids-trace-prev');if(prev){idx=(idx-1+data[lang].chars.length)%data[lang].chars.length;render();return;}
  if(e.target.closest('#kids-trace-clear')){clear();if(msg)msg.textContent='Board cleared. Try again!';return;}
  const sw=e.target.closest('[data-pen-color]');if(sw){color=sw.dataset.penColor;erase=false;document.querySelectorAll('[data-pen-color]').forEach(b=>{const on=b===sw;b.classList.toggle('is-selected',on);b.setAttribute('aria-pressed',String(on));});$('kids-trace-eraser')?.setAttribute('aria-pressed','false');if(msg)msg.textContent='Pen selected. Happy tracing!';return;}
  if(e.target.closest('#kids-trace-eraser')){erase=true;document.querySelectorAll('[data-pen-color]').forEach(b=>{b.classList.remove('is-selected');b.setAttribute('aria-pressed','false');});$('kids-trace-eraser').setAttribute('aria-pressed','true');if(msg)msg.textContent='Eraser selected. Draw over your marks to erase.';}
 });
 function resize(){const r=canvas.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);if(!r.width)return;const old=document.createElement('canvas');old.width=canvas.width;old.height=canvas.height;old.getContext('2d').drawImage(canvas,0,0);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';ctx.lineJoin='round';if(old.width&&old.height)ctx.drawImage(old,0,0,old.width,old.height,0,0,r.width,r.height);}
 const pos=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;down=true;last=pos(e);canvas.setPointerCapture(e.pointerId);ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=erase?26:8;ctx.beginPath();ctx.arc(last.x,last.y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();e.preventDefault();});
 canvas.addEventListener('pointermove',e=>{if(!down)return;const p=pos(e);ctx.globalCompositeOperation=erase?'destination-out':'source-over';ctx.strokeStyle=color;ctx.lineWidth=erase?26:8;ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;e.preventDefault();});
 const stop=()=>{down=false;last=null;ctx.globalCompositeOperation='source-over';};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
 resize();if('ResizeObserver'in window)new ResizeObserver(resize).observe(canvas);render();
}
})();