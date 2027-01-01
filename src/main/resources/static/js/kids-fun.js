(() => {
  'use strict';
  const area = document.getElementById('kids-play-area');
  const content = document.getElementById('kids-game-content');
  const title = document.getElementById('kids-game-title');
  const feedback = document.getElementById('kids-feedback');
  const scoreLabel = document.getElementById('kids-score');
  if (!area || !content || !title || !feedback || !scoreLabel) return;

  let stars = 0;
  let memoryOpen = [];
  let memoryMatched = [];
  let memoryBusy = false;
  let countAnswer = 0;
  let sortItem = null;
  let guessIndex = 0;
  const games = {
    memory: 'Fruit Memory', count: 'Count the Fruits', sort: 'Fruit or Veggie?', guess: 'Guess the Fruit'
  };
  const shuffle = items => [...items].sort(() => Math.random() - 0.5);
  const award = message => { stars += 1; scoreLabel.textContent = `⭐ Stars: ${stars}`; feedback.textContent = message; };
  const option = (label, action) => {
    const button = document.createElement('button'); button.type = 'button'; button.className = 'kids-option'; button.textContent = label; button.addEventListener('click', action); return button;
  };
  const start = name => {
    area.hidden = false; area.removeAttribute('hidden'); area.style.display = 'block'; title.textContent = games[name]; content.replaceChildren(); feedback.textContent = 'You can do it!';
    scoreLabel.textContent = `⭐ Stars: ${stars}`;
    if (name === 'memory') startMemory();
    if (name === 'count') startCount();
    if (name === 'sort') startSort();
    if (name === 'guess') startGuess();
    area.scrollIntoView({behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest'});
  };
  function startMemory() {
    memoryOpen = []; memoryMatched = []; memoryBusy = false;
    const cards = shuffle(['🍎','🍌','🍇','🍊','🍎','🍌','🍇','🍊']);
    const grid = document.createElement('div'); grid.className = 'kids-memory-grid'; grid.setAttribute('aria-label','Fruit matching cards');
    cards.forEach((fruit, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = 'kids-memory-card is-hidden'; button.textContent = '❔'; button.setAttribute('aria-label',`Hidden fruit card ${index + 1}`);
      button.addEventListener('click', () => {
        if (memoryBusy || memoryMatched.includes(index) || memoryOpen.some(x => x.index === index)) return;
        button.textContent = fruit; button.classList.remove('is-hidden'); button.setAttribute('aria-label',fruit);
        memoryOpen.push({index,fruit,button});
        if (memoryOpen.length === 2) {
          const [a,b] = memoryOpen;
          if (a.fruit === b.fruit) { memoryMatched.push(a.index,b.index); memoryOpen = []; award('Great match! ⭐'); if (memoryMatched.length === cards.length) feedback.textContent = 'Wonderful! You matched every fruit! 🎉'; }
          else { memoryBusy = true; feedback.textContent = 'Not a match yet. Try again!'; window.setTimeout(() => { [a,b].forEach(x => {x.button.textContent='❔';x.button.classList.add('is-hidden');x.button.setAttribute('aria-label','Hidden fruit card');}); memoryOpen=[];memoryBusy=false; }, 850); }
        }
      }); grid.append(button);
    });
    content.append(grid); feedback.textContent = 'Tap two cards to find matching fruits.';
  }
  function startCount() {
    const amount = 2 + Math.floor(Math.random() * 5); countAnswer = amount;
    const prompt = document.createElement('p'); prompt.className = 'kids-prompt'; prompt.textContent = `How many apples can you count? ${'🍎 '.repeat(amount)}`;
    const choices = document.createElement('div'); choices.className = 'kids-options';
    shuffle([...new Set([amount, Math.max(1,amount-1), Math.min(7,amount+1), 1 + Math.floor(Math.random()*7)])]).slice(0,3).sort().forEach(n => choices.append(option(String(n), () => { if (n === countAnswer) { award('That’s right! Excellent counting! 🌟'); } else feedback.textContent = 'Good try! Count the apples once more.'; })));
    content.append(prompt,choices);
  }
  function startSort() {
    const items = [{emoji:'🍌',kind:'fruit',name:'Banana'},{emoji:'🥕',kind:'veggie',name:'Carrot'},{emoji:'🍎',kind:'fruit',name:'Apple'},{emoji:'🥦',kind:'veggie',name:'Broccoli'},{emoji:'🍇',kind:'fruit',name:'Grapes'},{emoji:'🍅',kind:'veggie',name:'Tomato'}];
    sortItem = shuffle(items)[0];
    const prompt = document.createElement('p'); prompt.className='kids-prompt'; prompt.textContent=`Where does ${sortItem.emoji} ${sortItem.name} belong?`;
    const choices = document.createElement('div'); choices.className='kids-options';
    choices.append(option('🍎 Fruit basket',()=>check('fruit')),option('🥕 Vegetable basket',()=>check('veggie')));
    function check(kind){if(kind===sortItem.kind){award(`Correct! ${sortItem.name} is in the right basket!`);const next=option('Next food →',()=>start('sort'));content.append(next);}else feedback.textContent='Almost! Have another try.';}
    content.append(prompt,choices);
  }
  function startGuess() {
    const questions=[{emoji:'🍌',clue:'I am yellow, soft inside and monkeys are often shown eating me.',answer:'Banana',choices:['Banana','Apple','Grapes']},{emoji:'🍉',clue:'I am big, green outside and red inside with seeds.',answer:'Watermelon',choices:['Orange','Watermelon','Pineapple']},{emoji:'🍍',clue:'I have a spiky crown and a sweet golden inside.',answer:'Pineapple',choices:['Mango','Pineapple','Guava']},{emoji:'🍇',clue:'I grow in bunches and can be green or purple.',answer:'Grapes',choices:['Grapes','Papaya','Banana']}];
    const q=questions[guessIndex % questions.length];
    const prompt=document.createElement('p');prompt.className='kids-prompt';prompt.textContent=`${q.emoji} ${q.clue}`;
    const choices=document.createElement('div');choices.className='kids-options';
    shuffle(q.choices).forEach(answer=>choices.append(option(answer,()=>{if(answer===q.answer){award(`Yes! It is ${q.answer}! 🎉`);guessIndex++;content.append(option('Next clue →',()=>start('guess')));}else feedback.textContent='Nice try! Read the clue and guess again.';})));
    content.append(prompt,choices);
  }
  // Delegated click handling also covers the visible 'Play now' label inside each card.
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-game]');
    if (button && games[button.dataset.game]) start(button.dataset.game);
  });
  document.getElementById('kids-close')?.addEventListener('click', () => { area.hidden = true; area.style.display = 'none'; content.replaceChildren(); });


  // Guided tracing practice. Starter sequences are provided for each language.
  const traceCanvas = document.getElementById('kids-trace-canvas');
  if (traceCanvas) {
    const traceCtx = traceCanvas.getContext('2d');
    const languageData = {
      odia: {name:'ଓଡ଼ିଆ', chars:['ଅ','ଆ','ଇ','ଈ','ଉ','ଊ','ଏ','ଐ','ଓ','ଔ','କ','ଖ','ଗ','ଘ','ଚ','ଛ','ଜ','ଟ','ଡ','ତ','ଦ','ନ','ପ','ବ','ମ','ଯ','ର','ଲ','ସ','ହ']},
      english: {name:'English', chars:['A','B','C','D','E','F','G','H','I','J','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y','Z','a','b','c','d','e','f']},
      hindi: {name:'हिन्दी', chars:['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ','क','ख','ग','घ','च','छ','ज','ट','ठ','ड','त','द','न','प','ब','म','य','र','ल','स','ह']},
      kannada: {name:'ಕನ್ನಡ', chars:['ಅ','ಆ','ಇ','ಈ','ಉ','ಊ','ಋ','ಎ','ಏ','ಐ','ಒ','ಓ','ಔ','ಕ','ಖ','ಗ','ಘ','ಚ','ಜ','ಟ','ಡ','ತ','ದ','ನ','ಪ','ಬ','ಮ','ಯ','ರ','ಲ','ಸ','ಹ']},
      telugu: {name:'తెలుగు', chars:['అ','ఆ','ఇ','ఈ','ఉ','ఊ','ఋ','ఎ','ఏ','ఐ','ఒ','ఓ','ఔ','క','ఖ','గ','ఘ','చ','జ','ట','డ','త','ద','న','ప','బ','మ','య','ర','ల','స','హ']},
      marathi: {name:'मराठी', chars:['अ','आ','इ','ई','उ','ऊ','ए','ऐ','ओ','औ','क','ख','ग','घ','च','छ','ज','ट','ठ','ड','त','द','न','प','ब','म','य','र','ल','स','ह']}
    };
    let currentLanguage='odia', characterIndex=0, drawing=false, lastPoint=null;
    const languageLabel=document.getElementById('kids-trace-language');
    const progressLabel=document.getElementById('kids-trace-progress');
    const traceFeedback=document.getElementById('kids-trace-feedback');
    const getCharacter=()=>languageData[currentLanguage].chars[characterIndex];
    function drawGuide(){
      const dpr=Math.max(1,window.devicePixelRatio||1),rect=traceCanvas.getBoundingClientRect();
      const width=Math.max(280,Math.round(rect.width)),height=Math.max(180,Math.round(rect.height));
      traceCanvas.width=Math.round(width*dpr);traceCanvas.height=Math.round(height*dpr);traceCtx.setTransform(dpr,0,0,dpr,0,0);
      traceCtx.clearRect(0,0,width,height);traceCtx.fillStyle='#a9b9a1';
      traceCtx.font='220px "Noto Sans Oriya", "Noto Sans Kannada", "Noto Sans Telugu", "Noto Sans Devanagari", sans-serif';
      traceCtx.textAlign='center';traceCtx.textBaseline='middle';traceCtx.globalAlpha=.42;traceCtx.fillText(getCharacter(),width/2,height/2+5,width*.8);traceCtx.globalAlpha=1;
      traceCtx.setLineDash([5,8]);traceCtx.strokeStyle='#d6e3cf';traceCtx.lineWidth=2;traceCtx.beginPath();traceCtx.moveTo(width*.12,height*.78);traceCtx.lineTo(width*.88,height*.78);traceCtx.stroke();traceCtx.setLineDash([]);
    }
    function updateTrace(){
      languageLabel.textContent=`${languageData[currentLanguage].name} tracing`;
      progressLabel.textContent=`Letter ${characterIndex+1} of ${languageData[currentLanguage].chars.length}`;
      traceFeedback.textContent='Trace the faint letter by following its shape.';
      document.querySelectorAll('[data-language]').forEach(b=>{const active=b.dataset.language===currentLanguage;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});drawGuide();
    }
    document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>{currentLanguage=button.dataset.language;characterIndex=0;updateTrace();}));
    const point=event=>{const r=traceCanvas.getBoundingClientRect();return{x:event.clientX-r.left,y:event.clientY-r.top};};
    traceCanvas.addEventListener('pointerdown',event=>{drawing=true;lastPoint=point(event);traceCanvas.setPointerCapture?.(event.pointerId);event.preventDefault();});
    traceCanvas.addEventListener('pointermove',event=>{if(!drawing)return;const p=point(event);traceCtx.strokeStyle='#176b3a';traceCtx.lineWidth=8;traceCtx.lineCap='round';traceCtx.lineJoin='round';traceCtx.beginPath();traceCtx.moveTo(lastPoint.x,lastPoint.y);traceCtx.lineTo(p.x,p.y);traceCtx.stroke();lastPoint=p;event.preventDefault();});
    const stopDrawing=()=>{drawing=false;lastPoint=null;};
    traceCanvas.addEventListener('pointerup',stopDrawing);traceCanvas.addEventListener('pointercancel',stopDrawing);traceCanvas.addEventListener('lostpointercapture',stopDrawing);
    document.getElementById('kids-trace-clear')?.addEventListener('click',drawGuide);
    document.getElementById('kids-trace-prev')?.addEventListener('click',()=>{characterIndex=(characterIndex-1+languageData[currentLanguage].chars.length)%languageData[currentLanguage].chars.length;updateTrace();});
    document.getElementById('kids-trace-next')?.addEventListener('click',()=>{characterIndex=(characterIndex+1)%languageData[currentLanguage].chars.length;updateTrace();});
    if('ResizeObserver' in window)new ResizeObserver(drawGuide).observe(traceCanvas);
    updateTrace();
  }
})();
