(() => {
'use strict';
function initKidsCorner() {
 const byId=id=>document.getElementById(id);
 const games={memory:'Fruit Memory',count:'Count the Fruits',sort:'Fruit or Veggie?',guess:'Guess the Fruit'};
 const area=byId('kids-play-area'),content=byId('kids-game-content'),title=byId('kids-game-title'),feedback=byId('kids-feedback'),score=byId('kids-score');
 let stars=0, memoryOpen=[], memoryMatched=[], memoryBusy=false, guessIndex=0;
 const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
 const say=s=>{if(feedback)feedback.textContent=s;};
 const award=s=>{stars++;if(score)score.textContent=`⭐ Stars: ${stars}`;say(s);};
 const makeButton=(label,fn,cls='kids-option')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;};
 function startGame(key){
  if(!games[key]||!area||!content||!title)return;
  area.hidden=false;area.style.display='block';area.setAttribute('aria-hidden','false');
  title.textContent=games[key];content.replaceChildren();if(score)score.textContent=`⭐ Stars: ${stars}`;
  say('You can do it!');
  ({memory:memoryGame,count:countGame,sort:sortGame,guess:guessGame})[key]();
  area.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
 }
 function memoryGame(){
  memoryOpen=[];memoryMatched=[];memoryBusy=false;
  const fruits=shuffle(['🍎','🍌','🍇','🍊','🍎','🍌','🍇','🍊']);const grid=document.createElement('div');grid.className='kids-memory-grid';
  fruits.forEach((fruit,i)=>{const b=makeButton('❔',()=>{if(memoryBusy||memoryMatched.includes(i)||memoryOpen.some(x=>x.i===i))return;b.textContent=fruit;b.classList.remove('is-hidden');memoryOpen.push({i,fruit,b});if(memoryOpen.length===2){const [a,c]=memoryOpen;if(a.fruit===c.fruit){memoryMatched.push(a.i,c.i);memoryOpen=[];award('Great match! ⭐');if(memoryMatched.length===fruits.length)say('Wonderful! You matched every fruit! 🎉');}else{memoryBusy=true;say('Not a match yet. Try again!');setTimeout(()=>{[a,c].forEach(x=>{x.b.textContent='❔';x.b.classList.add('is-hidden');});memoryOpen=[];memoryBusy=false;},750);}}},'kids-memory-card is-hidden');grid.append(b);});
  content.append(grid);say('Tap two cards to find matching fruits.');
 }
 function countGame(){
  const n=2+Math.floor(Math.random()*5),p=document.createElement('p'),choices=document.createElement('div');p.className='kids-prompt';p.textContent=`How many apples can you count? ${'🍎 '.repeat(n)}`;choices.className='kids-options';
  shuffle([...new Set([n,Math.max(1,n-1),Math.min(7,n+1),1+Math.floor(Math.random()*7)])]).slice(0,3).forEach(v=>choices.append(makeButton(String(v),()=>v===n?award('That’s right! Excellent counting! 🌟'):say('Good try! Count the apples once more.'))));content.append(p,choices);
 }
 function sortGame(){
  const items=[{e:'🍌',n:'Banana',k:'fruit'},{e:'🥕',n:'Carrot',k:'veggie'},{e:'🍎',n:'Apple',k:'fruit'},{e:'🥦',n:'Broccoli',k:'veggie'},{e:'🍇',n:'Grapes',k:'fruit'},{e:'🍅',n:'Tomato',k:'veggie'}],item=shuffle(items)[0];
  const p=document.createElement('p'),choices=document.createElement('div');p.className='kids-prompt';p.textContent=`Where does ${item.e} ${item.n} belong?`;choices.className='kids-options';
  const check=k=>{if(k===item.k){award(`Correct! ${item.n} belongs in that basket!`);choices.replaceChildren(makeButton('Next food →',sortGame));}else say('Almost! Have another try.');};
  choices.append(makeButton('🍎 Fruit basket',()=>check('fruit')),makeButton('🥕 Vegetable basket',()=>check('veggie')));content.append(p,choices);
 }
 function guessGame(){
  const qs=[{e:'🍌',clue:'I am yellow and monkeys are often shown eating me.',a:'Banana',o:['Banana','Apple','Grapes']},{e:'🍉',clue:'I am green outside and red inside.',a:'Watermelon',o:['Orange','Watermelon','Pineapple']},{e:'🍍',clue:'I have a spiky crown and sweet golden inside.',a:'Pineapple',o:['Mango','Pineapple','Guava']},{e:'🍇',clue:'I grow in bunches and can be green or purple.',a:'Grapes',o:['Grapes','Papaya','Banana']}],q=qs[guessIndex%qs.length];
  const p=document.createElement('p'),choices=document.createElement('div');p.className='kids-prompt';p.textContent=`${q.e} ${q.clue}`;choices.className='kids-options';
  shuffle(q.o).forEach(a=>choices.append(makeButton(a,()=>{if(a===q.a){award(`Yes! It is ${q.a}! 🎉`);guessIndex++;choices.replaceChildren(makeButton('Next clue →',guessGame));}else say('Nice try! Read the clue and guess again.');})));content.replaceChildren(p,choices);
 }
 document.querySelectorAll('.kids-game-card[data-game]').forEach(card=>{card.addEventListener('click',e=>{e.preventDefault();startGame(card.dataset.game);});card.setAttribute('aria-label',`${card.querySelector('strong')?.textContent||games[card.dataset.game]} — Play now`);});
 byId('kids-close')?.addEventListener('click',()=>{if(area){area.hidden=true;area.style.display='none';area.setAttribute('aria-hidden','true');}content?.replaceChildren();});

 const canvas=byId('kids-trace-canvas'),guide=byId('kids-trace-guide');
 if(canvas&&guide){
  const ctx=canvas.getContext('2d');
  const languages={
   odia:{name:'ଓଡ଼ିଆ',chars:['ଅ','ଆ','ଇ','ଈ','ଉ','ଊ','ଋ','ଏ','ଐ','ଓ','ଔ','କ','ଖ','ଗ','ଘ','ଙ','ଚ','ଛ','ଜ','ଝ','ଞ','ଟ','ଠ','ଡ','ଢ','ଣ','ତ','ଥ','ଦ','ଧ','ନ','ପ','ଫ','ବ','ଭ','ମ','ଯ','ର','ଲ','ଳ','ଶ','ଷ','ସ','ହ']},
   english:{name:'English',chars:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('')},
   hindi:{name:'हिन्दी',chars:['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः','क','ख','ग','घ','ङ','च','छ','ज','झ','ञ','ट','ठ','ड','ढ','ण','त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व','श','ष','स','ह']},
   kannada:{name:'ಕನ್ನಡ',chars:['ಅ','ಆ','ಇ','ಈ','ಉ','ಊ','ಋ','ಎ','ಏ','ಐ','ಒ','ಓ','ಔ','ಅಂ','ಕ','ಖ','ಗ','ಘ','ಙ','ಚ','ಛ','ಜ','ಝ','ಞ','ಟ','ಠ','ಡ','ಢ','ಣ','ತ','ಥ','ದ','ಧ','ನ','ಪ','ಫ','ಬ','ಭ','ಮ','ಯ','ರ','ಲ','ವ','ಶ','ಷ','ಸ','ಹ']},
   telugu:{name:'తెలుగు',chars:['అ','ఆ','ఇ','ఈ','ఉ','ఊ','ఋ','ఎ','ఏ','ఐ','ఒ','ఓ','ఔ','అం','క','ఖ','గ','ఘ','ఙ','చ','ఛ','జ','ఝ','ఞ','ట','ఠ','డ','ఢ','ణ','త','థ','ద','ధ','న','ప','ఫ','బ','భ','మ','య','ర','ల','వ','శ','ష','స','హ']},
   marathi:{name:'मराठी',chars:['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः','क','ख','ग','घ','ङ','च','छ','ज','झ','ञ','ट','ठ','ड','ढ','ण','त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व','श','ष','स','ह']}
  };
  const words={
   odia:[
    ['🥭','ଆମ୍ବ','Mango'],['⚽','ବଲ୍','Ball'],['🐱','ବିଲେଇ','Cat'],['🐶','କୁକୁର','Dog'],['🐘','ହାତୀ','Elephant'],['🐟','ମାଛ','Fish'],['🍇','ଅଙ୍ଗୁର','Grapes'],['🏠','ଘର','House'],['🍦','ଆଇସକ୍ରିମ୍','Ice cream'],['🏺','ଜଗ୍','Jug'],['🪁','ଗୁଡ଼ି','Kite'],['🦁','ସିଂହ','Lion'],['🥭','ଆମ୍ବ','Mango'],['🪺','ବସା','Nest'],['🍊','କମଳା','Orange'],['🦜','ଶୁଆ','Parrot'],['👑','ରାଣୀ','Queen'],['🐇','ଠେକୁଆ','Rabbit'],['☀️','ସୂର୍ଯ୍ୟ','Sun'],['🐅','ବାଘ','Tiger'],['☂️','ଛତା','Umbrella'],['🚐','ଭ୍ୟାନ୍','Van'],['⌚','ଘଡ଼ି','Watch'],['🎼','ଜାଇଲୋଫୋନ୍','Xylophone'],['🐂','ୟାକ୍','Yak'],['🦓','ଜେବ୍ରା','Zebra']
   ],
   english:[
    ['🍎','Apple','Apple'],['⚽','Ball','Ball'],['🐱','Cat','Cat'],['🐶','Dog','Dog'],['🐘','Elephant','Elephant'],['🐟','Fish','Fish'],['🍇','Grapes','Grapes'],['🏠','House','House'],['🍦','Ice cream','Ice cream'],['🏺','Jug','Jug'],['🪁','Kite','Kite'],['🦁','Lion','Lion'],['🥭','Mango','Mango'],['🪺','Nest','Nest'],['🍊','Orange','Orange'],['🦜','Parrot','Parrot'],['👑','Queen','Queen'],['🐇','Rabbit','Rabbit'],['☀️','Sun','Sun'],['🐅','Tiger','Tiger'],['☂️','Umbrella','Umbrella'],['🚐','Van','Van'],['⌚','Watch','Watch'],['🎼','Xylophone','Xylophone'],['🐂','Yak','Yak'],['🦓','Zebra','Zebra']
   ],
   hindi:[
    ['🍎','अनार','Pomegranate'],['⚽','गेंद','Ball'],['🐱','बिल्ली','Cat'],['🐶','कुत्ता','Dog'],['🐘','हाथी','Elephant'],['🐟','मछली','Fish'],['🍇','अंगूर','Grapes'],['🏠','घर','House'],['🍦','आइसक्रीम','Ice cream'],['🏺','जग','Jug'],['🪁','पतंग','Kite'],['🦁','शेर','Lion'],['🥭','आम','Mango'],['🪺','घोंसला','Nest'],['🍊','संतरा','Orange'],['🦜','तोता','Parrot'],['👑','रानी','Queen'],['🐇','खरगोश','Rabbit'],['☀️','सूरज','Sun'],['🐅','बाघ','Tiger'],['☂️','छाता','Umbrella'],['🚐','वैन','Van'],['⌚','घड़ी','Watch'],['🎼','जाइलोफोन','Xylophone'],['🐂','याक','Yak'],['🦓','ज़ेब्रा','Zebra']
   ],
   kannada:[
    ['🫒','ಅಂಜೂರ','Fig'],['⚽','ಚೆಂಡು','Ball'],['🐱','ಬೆಕ್ಕು','Cat'],['🐶','ನಾಯಿ','Dog'],['🐘','ಆನೆ','Elephant'],['🐟','ಮೀನು','Fish'],['🍇','ದ್ರಾಕ್ಷಿ','Grapes'],['🏠','ಮನೆ','House'],['🍦','ಐಸ್ ಕ್ರೀಮ್','Ice cream'],['🏺','ಜಗ್','Jug'],['🪁','ಗಾಳಿಪಟ','Kite'],['🦁','ಸಿಂಹ','Lion'],['🥭','ಮಾವು','Mango'],['🪺','ಗೂಡು','Nest'],['🍊','ಕಿತ್ತಳೆ','Orange'],['🦜','ಗಿಳಿ','Parrot'],['👑','ರಾಣಿ','Queen'],['🐇','ಮೊಲ','Rabbit'],['☀️','ಸೂರ್ಯ','Sun'],['🐅','ಹುಲಿ','Tiger'],['☂️','ಛತ್ರಿ','Umbrella'],['🚐','ವ್ಯಾನ್','Van'],['⌚','ಗಡಿಯಾರ','Watch'],['🎼','ಜೈಲೋಫೋನ್','Xylophone'],['🐂','ಯಾಕ್','Yak'],['🦓','ಜೀಬ್ರಾ','Zebra']
   ],
   telugu:[
    ['🍌','అరటి','Banana'],['⚽','బంతి','Ball'],['🐱','పిల్లి','Cat'],['🐶','కుక్క','Dog'],['🐘','ఏనుగు','Elephant'],['🐟','చేప','Fish'],['🍇','ద్రాక్ష','Grapes'],['🏠','ఇల్లు','House'],['🍦','ఐస్ క్రీమ్','Ice cream'],['🏺','జగ్గు','Jug'],['🪁','గాలిపటం','Kite'],['🦁','సింహం','Lion'],['🥭','మామిడి','Mango'],['🪺','గూడు','Nest'],['🍊','నారింజ','Orange'],['🦜','చిలుక','Parrot'],['👑','రాణి','Queen'],['🐇','కుందేలు','Rabbit'],['☀️','సూర్యుడు','Sun'],['🐅','పులి','Tiger'],['☂️','గొడుగు','Umbrella'],['🚐','వ్యాన్','Van'],['⌚','గడియారం','Watch'],['🎼','జైలోఫోన్','Xylophone'],['🐂','యాక్','Yak'],['🦓','జీబ్రా','Zebra']
   ],
   marathi:[
    ['🍍','अननस','Pineapple'],['⚽','चेंडू','Ball'],['🐱','मांजर','Cat'],['🐶','कुत्रा','Dog'],['🐘','हत्ती','Elephant'],['🐟','मासा','Fish'],['🍇','द्राक्षे','Grapes'],['🏠','घर','House'],['🍦','आईस्क्रीम','Ice cream'],['🏺','जग','Jug'],['🪁','पतंग','Kite'],['🦁','सिंह','Lion'],['🥭','आंबा','Mango'],['🪺','घरटे','Nest'],['🍊','संत्रे','Orange'],['🦜','पोपट','Parrot'],['👑','राणी','Queen'],['🐇','ससा','Rabbit'],['☀️','सूर्य','Sun'],['🐅','वाघ','Tiger'],['☂️','छत्री','Umbrella'],['🚐','व्हॅन','Van'],['⌚','घड्याळ','Watch'],['🎼','झायलोफोन','Xylophone'],['🐂','याक','Yak'],['🦓','झेब्रा','Zebra']
   ]
  };
  let language='odia',index=0,pen='#176b3a',eraser=false,drawing=false,last=null;
  const msg=byId('kids-trace-feedback'),label=byId('kids-trace-language'),progress=byId('kids-trace-progress');
  function clear(){const r=canvas.getBoundingClientRect();ctx.clearRect(0,0,r.width,r.height);drawing=false;last=null;}
  function render(){const list=languages[language].chars;guide.textContent=list[index];label.textContent=`${languages[language].name} tracing`;progress.textContent=`Letter ${index+1} of ${list.length}`;const tracedLetter=list[index];const word=words[language].find(w=>w[1].toLocaleLowerCase().startsWith(tracedLetter.toLocaleLowerCase()));byId('kids-word-letter').textContent=tracedLetter;byId('kids-word-picture').textContent=word?word[0]:'🔤';byId('kids-word-picture').setAttribute('aria-label',word?word[2]+' picture':'No matching example available for '+tracedLetter);byId('kids-word-native').textContent=word?word[1]:'Let’s practise this letter';byId('kids-word-english').textContent=word?word[2]:'A matching word will be added for this letter.';document.querySelectorAll('[data-language]').forEach(b=>{const active=b.dataset.language===language;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});clear();if(msg)msg.textContent='Trace the big letter with your finger or mouse. Select Next letter when ready.';}
  document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{if(!languages[b.dataset.language])return;language=b.dataset.language;index=0;render();}));
  byId('kids-trace-next')?.addEventListener('click',()=>{index=(index+1)%languages[language].chars.length;render();});
  byId('kids-trace-prev')?.addEventListener('click',()=>{index=(index-1+languages[language].chars.length)%languages[language].chars.length;render();});
  byId('kids-trace-clear')?.addEventListener('click',()=>{clear();if(msg)msg.textContent='Board cleared. Try again!';});
  function speak(text,lang,rate=0.85){if(!('speechSynthesis'in window)){if(msg)msg.textContent='Audio is not supported by this browser. Try a recent Chrome browser.';return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=rate;const voices=window.speechSynthesis.getVoices();const v=voices.find(x=>x.lang.toLowerCase().startsWith(lang.toLowerCase()));if(v)u.voice=v;u.onstart=()=>{if(msg)msg.textContent='Playing pronunciation…';};u.onerror=()=>{if(msg)msg.textContent='This device may not have a voice installed for this language.';};u.onend=()=>{if(msg)msg.textContent='Listen again or continue tracing.';};window.speechSynthesis.speak(u);}
  const voiceCodes={odia:'or-IN',english:'en-IN',hindi:'hi-IN',kannada:'kn-IN',telugu:'te-IN',marathi:'mr-IN'};
  function currentMatchingWord(){const letter=languages[language].chars[index];return words[language].find(w=>w[1].toLocaleLowerCase().startsWith(letter.toLocaleLowerCase()));}
  byId('kids-audio-native')?.addEventListener('click',()=>{const w=currentMatchingWord();if(w)speak(w[1],voiceCodes[language]);else if(msg)msg.textContent='No matching word is available for this letter yet.';});
  byId('kids-audio-english')?.addEventListener('click',()=>{const w=currentMatchingWord();if(w)speak(w[2],'en-IN');else if(msg)msg.textContent='No matching word is available for this letter yet.';});
  byId('kids-audio-slow')?.addEventListener('click',()=>{const w=currentMatchingWord();if(w)speak(w[1],voiceCodes[language],0.58);else if(msg)msg.textContent='No matching word is available for this letter yet.';});
  document.querySelectorAll('[data-pen-color]').forEach(b=>b.addEventListener('click',()=>{pen=b.dataset.penColor;eraser=false;document.querySelectorAll('[data-pen-color]').forEach(x=>{const on=x===b;x.classList.toggle('is-selected',on);x.setAttribute('aria-pressed',String(on));});byId('kids-trace-eraser')?.setAttribute('aria-pressed','false');if(msg)msg.textContent='Pen selected. Happy tracing!';}));
  byId('kids-trace-eraser')?.addEventListener('click',()=>{eraser=true;document.querySelectorAll('[data-pen-color]').forEach(x=>{x.classList.remove('is-selected');x.setAttribute('aria-pressed','false');});byId('kids-trace-eraser').setAttribute('aria-pressed','true');if(msg)msg.textContent='Eraser selected. Draw over your marks to erase.';});
  const point=e=>{const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top};};
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;drawing=true;last=point(e);canvas.setPointerCapture(e.pointerId);ctx.globalCompositeOperation=eraser?'destination-out':'source-over';ctx.fillStyle=pen;ctx.lineWidth=eraser?25:8;ctx.beginPath();ctx.arc(last.x,last.y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();e.preventDefault();});
  canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=point(e);ctx.globalCompositeOperation=eraser?'destination-out':'source-over';ctx.strokeStyle=pen;ctx.lineWidth=eraser?25:8;ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;e.preventDefault();});
  const stop=()=>{drawing=false;last=null;ctx.globalCompositeOperation='source-over';};canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);canvas.addEventListener('lostpointercapture',stop);
  function sizeCanvas(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const dpr=Math.min(2,window.devicePixelRatio||1);canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineCap='round';ctx.lineJoin='round';}
  sizeCanvas();if('ResizeObserver'in window)new ResizeObserver(()=>{sizeCanvas();}).observe(canvas);render();
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initKidsCorner,{once:true});else initKidsCorner();
})();