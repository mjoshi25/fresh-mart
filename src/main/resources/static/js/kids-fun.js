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
    area.hidden = false; title.textContent = games[name]; content.replaceChildren(); feedback.textContent = 'You can do it!';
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
  document.querySelectorAll('[data-game]').forEach(button => button.addEventListener('click', () => start(button.dataset.game)));
  document.getElementById('kids-close')?.addEventListener('click', () => { area.hidden = true; content.replaceChildren(); });
})();
