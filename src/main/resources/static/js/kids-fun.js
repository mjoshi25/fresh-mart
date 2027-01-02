(() => {
'use strict';
function initKidsCorner() {
 const byId=id=>document.getElementById(id);
 const games={memory:'Fruit Memory',count:'Count the Fruits',sort:'Fruit or Veggie?',guess:'Guess the Fruit',odd:'Find the Odd One Out',healthy:'Healthy Food Hero',shapes:'Shape Safari',numbers:'Number Train',animals:'Animal Homes'};
 const area=byId('kids-play-area'),content=byId('kids-game-content'),title=byId('kids-game-title'),feedback=byId('kids-feedback'),score=byId('kids-score');
 let stars=0, memoryOpen=[], memoryMatched=[], memoryBusy=false, guessIndex=0, sortQueue=[], sortIndex=0;
 const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b;};
 const say=s=>{if(feedback)feedback.textContent=s;};
 const award=s=>{stars++;if(score)score.textContent=`⭐ Stars: ${stars}`;say(s);};
 const makeButton=(label,fn,cls='kids-option')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=label;b.addEventListener('click',fn);return b;};
 function startGame(key){
  if(!games[key]||!area||!content||!title)return;
  area.hidden=false;area.style.display='block';area.setAttribute('aria-hidden','false');
  title.textContent=games[key];content.replaceChildren();if(score)score.textContent=`⭐ Stars: ${stars}`;
  say('You can do it!');
  ({memory:memoryGame,count:countGame,sort:sortGame,guess:guessGame,odd:oddGame,healthy:healthyGame,shapes:shapesGame,numbers:numbersGame,animals:animalsGame})[key]();
  area.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
 }
 function memoryGame(){
  memoryOpen=[];memoryMatched=[];memoryBusy=false;
  const fruits=shuffle(['🍎','🍌','🍇','🍊','🥭','🍉','🍎','🍌','🍇','🍊','🥭','🍉']);const grid=document.createElement('div');grid.className='kids-memory-grid';
  fruits.forEach((fruit,i)=>{const b=makeButton('❔',()=>{if(memoryBusy||memoryMatched.includes(i)||memoryOpen.some(x=>x.i===i))return;b.textContent=fruit;b.classList.remove('is-hidden');memoryOpen.push({i,fruit,b});if(memoryOpen.length===2){const [a,c]=memoryOpen;if(a.fruit===c.fruit){memoryMatched.push(a.i,c.i);memoryOpen=[];award('Great match! ⭐');if(memoryMatched.length===fruits.length)say('Wonderful! You matched every fruit! 🎉');}else{memoryBusy=true;say('Not a match yet. Try again!');setTimeout(()=>{[a,c].forEach(x=>{x.b.textContent='❔';x.b.classList.add('is-hidden');});memoryOpen=[];memoryBusy=false;},750);}}},'kids-memory-card is-hidden');grid.append(b);});
  content.append(grid);say('Tap two cards to find matching fruits.');
 }
 function countGame(){
  const n=2+Math.floor(Math.random()*5),p=document.createElement('p'),choices=document.createElement('div');p.className='kids-prompt';p.textContent=`How many apples can you count? ${'🍎 '.repeat(n)}`;choices.className='kids-options';
  shuffle([...new Set([n,Math.max(1,n-1),Math.min(7,n+1),1+Math.floor(Math.random()*7)])]).slice(0,3).forEach(v=>choices.append(makeButton(String(v),()=>v===n?award('That’s right! Excellent counting! 🌟'):say('Good try! Count the apples once more.'))));content.append(p,choices);
 }
 function sortGame(newRound=true){
  // One shuffled round: every item appears once, so children do not see repeats until replay.
  const items=[
   {e:'🍌',n:'Banana',k:'fruit'},{e:'🥕',n:'Carrot',k:'veggie'},
   {e:'🍎',n:'Apple',k:'fruit'},{e:'🥦',n:'Broccoli',k:'veggie'},
   {e:'🍇',n:'Grapes',k:'fruit'},{e:'🥔',n:'Potato',k:'veggie'},
   {e:'🍊',n:'Orange',k:'fruit'},{e:'🥬',n:'Cabbage',k:'veggie'},
   {e:'🍓',n:'Strawberry',k:'fruit'},{e:'🧅',n:'Onion',k:'veggie'},
   {e:'🥭',n:'Mango',k:'fruit'},{e:'🌽',n:'Corn',k:'veggie'}
  ];
  if(newRound){sortQueue=shuffle(items);sortIndex=0;}
  if(sortIndex>=sortQueue.length){
   const done=document.createElement('p');done.className='kids-prompt';done.textContent=`🎉 Great sorting! You completed all ${sortQueue.length} foods.`;
   content.replaceChildren(done,makeButton('Play again ↻',()=>sortGame(true)),makeButton('Choose another game',()=>{content.replaceChildren();say('Choose a game to play again!');}));
   say('Amazing! Every food was sorted once.');return;
  }
  const item=sortQueue[sortIndex],p=document.createElement('p'),counter=document.createElement('p'),choices=document.createElement('div');
  counter.className='kids-question-count';counter.textContent=`Food ${sortIndex+1} of ${sortQueue.length}`;
  p.className='kids-prompt';p.textContent=`${item.e}  ${item.n}
Which basket does it belong in?`;choices.className='kids-options';
  const check=k=>{
   if(k!==item.k){say('Good try! Have another look and choose a basket.');return;}
   award(`Correct! ${item.n} goes in the ${item.k==='fruit'?'fruit':'vegetable'} basket!`);
   sortIndex++;
   choices.replaceChildren(makeButton(sortIndex<sortQueue.length?'Next food →':'See your result →',()=>sortGame(false)));
   counter.textContent=`Food ${sortIndex} of ${sortQueue.length} completed`;
  };
  choices.append(makeButton('🍎 Fruit basket',()=>check('fruit')),makeButton('🥕 Vegetable basket',()=>check('veggie')));
  content.replaceChildren(counter,p,choices);
 }
 function guessGame(){
  const qs=[
   {e:'🍌',clue:'I am long, yellow and soft inside.',a:'Banana',o:['Banana','Apple','Grapes']},
   {e:'🍉',clue:'I am large, green outside and red inside with black seeds.',a:'Watermelon',o:['Papaya','Watermelon','Guava']},
   {e:'🍍',clue:'I have a spiky crown and a rough, patterned skin.',a:'Pineapple',o:['Mango','Pineapple','Orange']},
   {e:'🍇',clue:'I grow in bunches and can be green or purple.',a:'Grapes',o:['Grapes','Papaya','Banana']},
   {e:'🥭',clue:'I am a sweet, juicy summer fruit, often called the king of fruits.',a:'Mango',o:['Mango','Pear','Lemon']},
   {e:'🍎',clue:'I can be red or green and people say I keep the doctor away.',a:'Apple',o:['Guava','Apple','Plum']},
   {e:'🍊',clue:'I am round, orange-coloured and full of juicy segments.',a:'Orange',o:['Orange','Pineapple','Coconut']},
   {e:'🍓',clue:'I am a small red fruit with tiny seeds on the outside.',a:'Strawberry',o:['Cherry','Strawberry','Lychee']},
   {e:'🍐',clue:'I am sweet, juicy and shaped wider at the bottom.',a:'Pear',o:['Pear','Lime','Peach']},
   {e:'🍑',clue:'I am soft, fuzzy and have a large stone inside.',a:'Peach',o:['Plum','Peach','Apple']},
   {e:'🍒',clue:'I am a small red fruit that often grows in pairs on a stem.',a:'Cherry',o:['Cherry','Date','Fig']},
   {e:'🥥',clue:'I have a hard brown shell and white flesh with water inside.',a:'Coconut',o:['Coconut','Melon','Avocado']},
   {e:'🍋',clue:'I am yellow, sour and often used to make lemonade.',a:'Lemon',o:['Mango','Lemon','Papaya']},
   {e:'🥝',clue:'I am brown and fuzzy outside, with green flesh and tiny black seeds.',a:'Kiwi',o:['Kiwi','Guava','Pear']},
   {e:'🍈',clue:'I have a pale green, sweet and juicy inside.',a:'Melon',o:['Melon','Lemon','Cherry']},
   {e:'🫐',clue:'I am a tiny blue-purple berry.',a:'Blueberry',o:['Blackberry','Blueberry','Raspberry']},
   {e:'🍅',clue:'I am often used in salads and sauces. I am botanically a fruit.',a:'Tomato',o:['Carrot','Tomato','Potato']},
   {e:'🥑',clue:'I have green creamy flesh and one large seed.',a:'Avocado',o:['Avocado','Apple','Orange']},
   {e:'🍈',clue:'My name starts with P. I have orange flesh and many black seeds.',a:'Papaya',o:['Pineapple','Papaya','Peach']},
   {e:'🍒',clue:'I am a small, dark red fruit with a single hard stone.',a:'Cherry',o:['Cherry','Grape','Lemon']},
   {e:'🫒',clue:'I am a small oval fruit, often green or black, used to make oil.',a:'Olive',o:['Olive','Plum','Date']},
   {e:'🍍',clue:'I grow close to the ground and my name begins with P.',a:'Pineapple',o:['Pineapple','Banana','Kiwi']},
   {e:'🍏',clue:'I am crisp, round and green.',a:'Green apple',o:['Green apple','Lime','Guava']},
   {e:'🍇',clue:'I can be dried to make raisins.',a:'Grapes',o:['Grapes','Watermelon','Peach']}
  ];
  if(guessIndex>=qs.length){
    const p=document.createElement('p');p.className='kids-prompt';p.textContent=`🎉 You completed all ${qs.length} fruit questions!`;
    const again=makeButton('Play again ↻',()=>{guessIndex=0;guessGame();});
    const done=makeButton('Choose another game',()=>{content.replaceChildren();say('Choose a game to play again!');});
    content.replaceChildren(p,again,done);say('Amazing work! You finished the fruit quiz.');return;
  }
  const q=qs[guessIndex],p=document.createElement('p'),choices=document.createElement('div'),counter=document.createElement('p');
  counter.className='kids-question-count';counter.textContent=`Question ${guessIndex+1} of ${qs.length}`;
  p.className='kids-prompt';p.textContent=`${q.e} ${q.clue}`;choices.className='kids-options';
  shuffle(q.o).forEach(a=>choices.append(makeButton(a,()=>{
    if(a===q.a){award(`Correct! ${q.a}! 🎉`);guessIndex++;choices.replaceChildren(makeButton(guessIndex<qs.length?'Next question →':'See your result →',guessGame));}
    else {say('Good try! Think about the clue and choose again.');}
  })));
  content.replaceChildren(counter,p,choices);
 }

 function oddGame(){
  const rounds=shuffle([
   {items:['🍎','🍌','🍇','🚗'],odd:'🚗',why:'The car is not a fruit.'},
   {items:['🥕','🥦','🍅','⚽'],odd:'⚽',why:'The ball is not a vegetable.'},
   {items:['🐶','🐱','🐰','🍊'],odd:'🍊',why:'The orange is food, not an animal.'},
   {items:['🔺','🟦','⭐','🥭'],odd:'🥭',why:'The mango is not a shape.'},
   {items:['🚌','🚲','🚗','🍉'],odd:'🍉',why:'The watermelon is not a vehicle.'},
   {items:['🌞','🌙','⭐','🥕'],odd:'🥕',why:'The carrot is not in the sky.'}
  ]);let i=0;
  const show=()=>{if(i>=rounds.length){const p=document.createElement('p');p.className='kids-prompt';p.textContent='🎉 Brilliant spotting! You found every odd one.';content.replaceChildren(p,makeButton('Play again ↻',oddGame),makeButton('Choose another game',()=>content.replaceChildren()));return;}
   const r=rounds[i],count=document.createElement('p'),prompt=document.createElement('p'),opts=document.createElement('div');count.className='kids-question-count';count.textContent=`Puzzle ${i+1} of ${rounds.length}`;prompt.className='kids-prompt';prompt.textContent='Which picture does not belong?';opts.className='kids-options';
   shuffle(r.items).forEach(item=>opts.append(makeButton(item,()=>{if(item===r.odd){award(`Yes! ${r.why} ⭐`);i++;opts.replaceChildren(makeButton(i<rounds.length?'Next puzzle →':'See result →',show));}else say('Good try! Look at all four pictures again.');})));content.replaceChildren(count,prompt,opts);
  };show();
 }
 function healthyGame(){
  const qs=shuffle([
   {q:'Which is a fruit?',o:['🥭 Mango','🧸 Teddy bear','🚲 Bicycle'],a:'🥭 Mango',why:'Mango is a fruit.'},
   {q:'Which food helps us grow strong?',o:['🥦 Vegetables','🍬 Only sweets','🥤 Only fizzy drinks'],a:'🥦 Vegetables',why:'Vegetables are part of a balanced diet.'},
   {q:'What should we do before eating?',o:['🧼 Wash our hands','🛝 Play in mud','🧸 Hide our hands'],a:'🧼 Wash our hands',why:'Clean hands help keep germs away.'},
   {q:'Which drink is best when you are thirsty?',o:['💧 Water','🧃 Sugary drink','🧋 Sweet shake'],a:'💧 Water',why:'Water is a great everyday drink.'},
   {q:'Which is a vegetable?',o:['🥕 Carrot','🍇 Grapes','🍍 Pineapple'],a:'🥕 Carrot',why:'Carrot is a vegetable.'},
   {q:'What should we do with fruits before eating?',o:['🚿 Wash them','🧽 Paint them','🧸 Hide them'],a:'🚿 Wash them',why:'Wash fruit with clean water before eating.'}
  ]);let i=0;
  const show=()=>{if(i>=qs.length){const p=document.createElement('p');p.className='kids-prompt';p.textContent='🏅 Healthy Food Hero! You finished the quiz.';content.replaceChildren(p,makeButton('Play again ↻',healthyGame),makeButton('Choose another game',()=>content.replaceChildren()));return;}
   const q=qs[i],count=document.createElement('p'),prompt=document.createElement('p'),opts=document.createElement('div');count.className='kids-question-count';count.textContent=`Question ${i+1} of ${qs.length}`;prompt.className='kids-prompt';prompt.textContent=q.q;opts.className='kids-options';shuffle(q.o).forEach(a=>opts.append(makeButton(a,()=>{if(a===q.a){award(`Correct! ${q.why} 🌟`);i++;opts.replaceChildren(makeButton(i<qs.length?'Next question →':'See result →',show));}else say('Nice try! Think about what keeps our body healthy.');})));content.replaceChildren(count,prompt,opts);
  };show();
 }

 function runMiniQuiz(titleText,questions,finishText){
  let i=0,correct=0;
  const show=()=>{
   if(i>=questions.length){
    const p=document.createElement('p');p.className='kids-prompt';p.textContent=`🏆 ${finishText} You got ${correct} of ${questions.length} right!`;
    content.replaceChildren(p,makeButton('Play again ↻',()=>runMiniQuiz(titleText,questions,finishText)),makeButton('Choose another game',()=>content.replaceChildren()));
    say('Fantastic learning! Keep exploring.');return;
   }
   const q=questions[i],counter=document.createElement('p'),prompt=document.createElement('p'),opts=document.createElement('div');
   counter.className='kids-question-count';counter.textContent=`Challenge ${i+1} of ${questions.length}`;
   prompt.className='kids-prompt';prompt.textContent=q.q;opts.className='kids-options';
   shuffle(q.o).forEach(answer=>opts.append(makeButton(answer,()=>{
    if(answer===q.a){correct++;award(`Brilliant! ${q.why} ⭐`);i++;opts.replaceChildren(makeButton(i<questions.length?'Next challenge →':'See your result →',show));}
    else say('Good try! Look carefully and try again.');
   })));
   content.replaceChildren(counter,prompt,opts);
  };show();
 }
 function shapesGame(){
  runMiniQuiz('Shape Safari',[
   {q:'Which one is a circle?',o:['⚪ Circle','🔺 Triangle','🟦 Square'],a:'⚪ Circle',why:'A circle is round.'},
   {q:'Which shape has three sides?',o:['⭐ Star','🔺 Triangle','🟦 Square'],a:'🔺 Triangle',why:'A triangle has three sides.'},
   {q:'Which shape has four equal sides?',o:['🟦 Square','⚪ Circle','❤️ Heart'],a:'🟦 Square',why:'A square has four equal sides.'},
   {q:'Which one looks like a rectangle?',o:['▭ Rectangle','⚪ Circle','🔺 Triangle'],a:'▭ Rectangle',why:'A rectangle has four sides and four corners.'},
   {q:'Which shape has no corners?',o:['⚪ Circle','🔺 Triangle','⭐ Star'],a:'⚪ Circle',why:'A circle has no corners.'}
  ],'Shape explorer!');
 }
 function numbersGame(){
  runMiniQuiz('Number Train',[
   {q:'What number comes after 3?',o:['2','4','6'],a:'4',why:'Counting goes 1, 2, 3, 4.'},
   {q:'How many stars are here? ⭐ ⭐ ⭐ ⭐',o:['3','4','5'],a:'4',why:'There are four stars.'},
   {q:'What number comes before 6?',o:['5','7','4'],a:'5',why:'Five comes before six.'},
   {q:'Which group has two balls?',o:['⚽ ⚽','⚽ ⚽ ⚽','⚽'],a:'⚽ ⚽',why:'That group has two balls.'},
   {q:'Complete the counting: 7, 8, __',o:['9','6','10'],a:'9',why:'Nine comes after eight.'}
  ],'Number champion!');
 }
 function animalsGame(){
  runMiniQuiz('Animal Homes',[
   {q:'Where does a fish live?',o:['🌊 Water','🌳 Tree','🏠 Nest'],a:'🌊 Water',why:'Fish live in water.'},
   {q:'Where does a bird make its home?',o:['🪺 Nest','🕳️ Burrow','🌊 Pond'],a:'🪺 Nest',why:'Many birds build nests.'},
   {q:'Where does a rabbit often live?',o:['🕳️ Burrow','🌊 Ocean','🌳 Nest'],a:'🕳️ Burrow',why:'Rabbits can live in burrows.'},
   {q:'Which animal lives in a hive?',o:['🐝 Bee','🐘 Elephant','🐟 Fish'],a:'🐝 Bee',why:'Bees live together in a hive.'},
   {q:'Which animal lives in the ocean?',o:['🐬 Dolphin','🐄 Cow','🐔 Hen'],a:'🐬 Dolphin',why:'Dolphins live in the sea.'}
  ],'Animal home expert!');
 }
 document.querySelectorAll('.kids-game-card[data-game]').forEach(card=>{card.addEventListener('click',e=>{e.preventDefault();startGame(card.dataset.game);});card.setAttribute('aria-label',`${card.querySelector('strong')?.textContent||games[card.dataset.game]} — Play now`);});
 byId('kids-close')?.addEventListener('click',()=>{if(area){area.hidden=true;area.style.display='none';area.setAttribute('aria-hidden','true');}content?.replaceChildren();});

 const canvas=byId('kids-trace-canvas'),guide=byId('kids-trace-guide'),glyph=byId('kids-trace-glyph'),motion=byId('kids-trace-motion'),centerline=byId('kids-trace-centerline');
 if(canvas&&guide){
  const ctx=canvas.getContext('2d');
  const languages={
   odia:{script:'Odia script',name:'ଓଡ଼ିଆ',vowels:['ଅ','ଆ','ଇ','ଈ','ଉ','ଊ','ଋ','ଏ','ଐ','ଓ','ଔ'],otherSigns:['ଅଂ','ଅଃ'],consonants:['କ','ଖ','ଗ','ଘ','ଙ','ଚ','ଛ','ଜ','ଝ','ଞ','ଟ','ଠ','ଡ','ଢ','ଣ','ତ','ଥ','ଦ','ଧ','ନ','ପ','ଫ','ବ','ଭ','ମ','ଯ','ର','ଲ','ଳ','ଶ','ଷ','ସ','ହ','କ୍ଷ','ଜ୍ଞ'],chars:['ଅ','ଆ','ଇ','ଈ','ଉ','ଊ','ଋ','ଏ','ଐ','ଓ','ଔ','ଅଂ','ଅଃ','କ','ଖ','ଗ','ଘ','ଙ','ଚ','ଛ','ଜ','ଝ','ଞ','ଟ','ଠ','ଡ','ଢ','ଣ','ତ','ଥ','ଦ','ଧ','ନ','ପ','ଫ','ବ','ଭ','ମ','ଯ','ର','ଲ','ଳ','ଶ','ଷ','ସ','ହ','କ୍ଷ','ଜ୍ଞ']},
   english:{script:'Latin alphabet',name:'English',chars:'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('')},
   hindi:{script:'Devanagari script (shared with Marathi)',name:'हिन्दी',chars:['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः','क','ख','ग','घ','ङ','च','छ','ज','झ','ञ','ट','ठ','ड','ढ','ण','त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व','श','ष','स','ह','क्ष','त्र','ज्ञ']},
   kannada:{script:'Kannada script',name:'ಕನ್ನಡ',chars:['ಅ','ಆ','ಇ','ಈ','ಉ','ಊ','ಋ','ಎ','ಏ','ಐ','ಒ','ಓ','ಔ','ಅಂ','ಌ','ಕ','ಖ','ಗ','ಘ','ಙ','ಚ','ಛ','ಜ','ಝ','ಞ','ಟ','ಠ','ಡ','ಢ','ಣ','ತ','ಥ','ದ','ಧ','ನ','ಪ','ಫ','ಬ','ಭ','ಮ','ಯ','ರ','ಲ','ವ','ಶ','ಷ','ಸ','ಹ','ಳ','ಕ್ಷ','ಜ್ಞ']},
   telugu:{script:'Telugu script',name:'తెలుగు',chars:['అ','ఆ','ఇ','ఈ','ఉ','ఊ','ఋ','ఎ','ఏ','ఐ','ఒ','ఓ','ఔ','అం','ఌ','క','ఖ','గ','ఘ','ఙ','చ','ఛ','జ','ఝ','ఞ','ట','ఠ','డ','ఢ','ణ','త','థ','ద','ధ','న','ప','ఫ','బ','భ','మ','య','ర','ల','వ','శ','ష','స','హ','ళ','ఱ','క్ష','జ్ఞ']},
   marathi:{script:'Devanagari script (shared with Hindi)',name:'मराठी',chars:['अ','आ','इ','ई','उ','ऊ','ऋ','ए','ऐ','ओ','औ','अं','अः','क','ख','ग','घ','ङ','च','छ','ज','झ','ञ','ट','ठ','ड','ढ','ण','त','थ','द','ध','न','प','फ','ब','भ','म','य','र','ल','व','श','ष','स','ह','क्ष','त्र','ज्ञ']}
  };
  const words={
odia:[["🐍", "ଅଜଗର", "Python", "ଅ"], ["🥭", "ଆମ୍ବ", "Mango", "ଆ"], ["🧱", "ଇଟା", "Brick", "ଇ"], ["🎋", "ଈଖୁ", "Sugarcane", "ଈ"], ["🐪", "ଉଠ", "Camel", "ଉ"], ["🧶", "ଊନ", "Wool", "ଊ"], ["🧘", "ଋଷି", "Sage", "ଋ"], ["🫚", "ଏଲାଚି", "Cardamom", "ଏ"], ["🐘", "ଐରାବତ", "Mythical elephant", "ଐ"], ["🧣", "ଓଢ଼ଣୀ", "Scarf", "ଓ"], ["💊", "ଔଷଧ", "Medicine", "ଔ"], ["🍌", "କଦଳୀ", "Banana", "କ"], ["🛏️", "ଖଟ", "Bed", "ଖ"], ["🐄", "ଗାଈ", "Cow", "ଗ"], ["🔔", "ଘଣ୍ଟା", "Bell", "ଘ"], ["🔤", "ଙକାର", "Letter sound practice", "ଙ"], ["🛞", "ଚକ", "Wheel", "ଚ"], ["☂️", "ଛତା", "Umbrella", "ଛ"], ["🚢", "ଜାହାଜ", "Ship", "ଜ"], ["🏞️", "ଝରଣା", "Waterfall", "ଝ"], ["🔤", "ଞକାର", "Letter sound practice", "ଞ"], ["🍅", "ଟମାଟୋ", "Tomato", "ଟ"], ["🐇", "ଠେକୁଆ", "Rabbit", "ଠ"], ["🚣", "ଡଙ୍ଗା", "Boat", "ଡ"], ["🥁", "ଢୋଲ", "Drum", "ଢ"], ["🔤", "ଣକାର", "Letter sound practice", "ଣ"], ["⭐", "ତାରା", "Star", "ତ"], ["🍽️", "ଥାଳି", "Plate", "ଥ"], ["🪔", "ଦୀପ", "Lamp", "ଦ"], ["🏹", "ଧନୁ", "Bow", "ଧ"], ["🥥", "ନଡ଼ିଆ", "Coconut", "ନ"], ["🪷", "ପଦ୍ମ", "Lotus", "ପ"], ["🌸", "ଫୁଲ", "Flower", "ଫ"], ["📘", "ବହି", "Book", "ବ"], ["🐻", "ଭାଲୁ", "Bear", "ଭ"], ["🐟", "ମାଛ", "Fish", "ମ"], ["🚗", "ଯାନ", "Vehicle", "ଯ"], ["🛺", "ରଥ", "Chariot", "ର"], ["🍋", "ଲେମ୍ବୁ", "Lemon", "ଲ"], ["🔤", "ଳକାର", "Letter sound practice", "ଳ"], ["🐚", "ଶଙ୍ଖ", "Conch", "ଶ"], ["⬡", "ଷଟ୍କୋଣ", "Hexagon", "ଷ"], ["🍎", "ସେଓ", "Apple", "ସ"], ["🐘", "ହାତୀ", "Elephant", "ହ"]],
english:[["🍎", "Apple", "Apple", "A"], ["⚽", "Ball", "Ball", "B"], ["🐱", "Cat", "Cat", "C"], ["🐶", "Dog", "Dog", "D"], ["🐘", "Elephant", "Elephant", "E"], ["🐟", "Fish", "Fish", "F"], ["🍇", "Grapes", "Grapes", "G"], ["🏠", "House", "House", "H"], ["🍦", "Ice cream", "Ice cream", "I"], ["🏺", "Jug", "Jug", "J"], ["🪁", "Kite", "Kite", "K"], ["🦁", "Lion", "Lion", "L"], ["🥭", "Mango", "Mango", "M"], ["🪺", "Nest", "Nest", "N"], ["🍊", "Orange", "Orange", "O"], ["🦜", "Parrot", "Parrot", "P"], ["👑", "Queen", "Queen", "Q"], ["🐇", "Rabbit", "Rabbit", "R"], ["☀️", "Sun", "Sun", "S"], ["🐅", "Tiger", "Tiger", "T"], ["☂️", "Umbrella", "Umbrella", "U"], ["🚐", "Van", "Van", "V"], ["⌚", "Watch", "Watch", "W"], ["🎼", "Xylophone", "Xylophone", "X"], ["🐂", "Yak", "Yak", "Y"], ["🦓", "Zebra", "Zebra", "Z"]],
hindi:[["🍎", "अनार", "Pomegranate", "अ"], ["🥭", "आम", "Mango", "आ"], ["🫘", "इमली", "Tamarind", "इ"], ["🎋", "ईख", "Sugarcane", "ई"], ["🦉", "उल्लू", "Owl", "उ"], ["🧶", "ऊन", "Wool", "ऊ"], ["🧘", "ऋषि", "Sage", "ऋ"], ["🦶", "एड़ी", "Heel", "ए"], ["👓", "ऐनक", "Glasses", "ऐ"], ["🥣", "ओखली", "Mortar", "ओ"], ["🛠️", "औजार", "Tool", "औ"], ["🍇", "अंगूर", "Grapes", "अं"], ["🔤", "अः (विसर्ग)", "Visarga sound practice", "अः"], ["🪷", "कमल", "Lotus", "क"], ["🐇", "खरगोश", "Rabbit", "ख"], ["🪴", "गमला", "Flower pot", "ग"], ["🕒", "घड़ी", "Clock", "घ"], ["🔤", "ङकार", "Letter sound practice", "ङ"], ["🥄", "चम्मच", "Spoon", "च"], ["☂️", "छाता", "Umbrella", "छ"], ["🚢", "जहाज", "Ship", "ज"], ["🚩", "झंडा", "Flag", "झ"], ["🔤", "ञकार", "Letter sound practice", "ञ"], ["🍅", "टमाटर", "Tomato", "ट"], ["🛒", "ठेला", "Cart", "ठ"], ["🥁", "डमरू", "Drum", "ड"], ["🥁", "ढोल", "Drum", "ढ"], ["🔤", "णकार", "Letter sound practice", "ण"], ["🍉", "तरबूज", "Watermelon", "त"], ["🍽️", "थाली", "Plate", "थ"], ["🚪", "दरवाजा", "Door", "द"], ["🏹", "धनुष", "Bow", "ध"], ["🚰", "नल", "Tap", "न"], ["🪁", "पतंग", "Kite", "प"], ["🍎", "फल", "Fruit", "फ"], ["🦆", "बतख", "Duck", "ब"], ["🐻", "भालू", "Bear", "भ"], ["🐟", "मछली", "Fish", "म"], ["🐂", "याक", "Yak", "य"], ["🛺", "रथ", "Chariot", "र"], ["🍬", "लड्डू", "Sweet", "ल"], ["✈️", "विमान", "Airplane", "व"], ["🦁", "शेर", "Lion", "श"], ["⬡", "षट्कोण", "Hexagon", "ष"], ["🍎", "सेब", "Apple", "स"], ["🐘", "हाथी", "Elephant", "ह"]],
marathi:[["🍍", "अननस", "Pineapple", "अ"], ["🥭", "आंबा", "Mango", "आ"], ["🍘", "इडली", "Idli", "इ"], ["🙏", "ईश्वर", "God", "ई"], ["🐭", "उंदीर", "Mouse", "उ"], ["🧶", "ऊन", "Wool", "ऊ"], ["🧘", "ऋषी", "Sage", "ऋ"], ["🌿", "एरंड", "Castor plant", "ए"], ["👓", "ऐनक", "Glasses", "ऐ"], ["🧣", "ओढणी", "Scarf", "ओ"], ["💊", "औषध", "Medicine", "औ"], ["💍", "अंगठी", "Ring", "अं"], ["🔤", "अः (विसर्ग)", "Visarga sound practice", "अः"], ["🪷", "कमळ", "Lotus", "क"], ["🐇", "खरगोश", "Rabbit", "ख"], ["🐄", "गाय", "Cow", "ग"], ["🕒", "घड्याळ", "Clock", "घ"], ["🔤", "ङकार", "Letter sound practice", "ङ"], ["⚽", "चेंडू", "Ball", "च"], ["☂️", "छत्री", "Umbrella", "छ"], ["🚢", "जहाज", "Ship", "ज"], ["🌳", "झाड", "Tree", "झ"], ["🔤", "ञकार", "Letter sound practice", "ञ"], ["🍅", "टोमॅटो", "Tomato", "ट"], ["🔖", "ठसा", "Stamp", "ठ"], ["🥁", "डमरू", "Drum", "ड"], ["🥁", "ढोल", "Drum", "ढ"], ["🔤", "णकार", "Letter sound practice", "ण"], ["⭐", "तारा", "Star", "त"], ["🍽️", "थाळी", "Plate", "थ"], ["🎒", "दप्तर", "School bag", "द"], ["🏹", "धनुष्य", "Bow", "ध"], ["🥥", "नारळ", "Coconut", "न"], ["🪁", "पतंग", "Kite", "प"], ["🌸", "फूल", "Flower", "फ"], ["🦆", "बदक", "Duck", "ब"], ["🎃", "भोपळा", "Pumpkin", "भ"], ["🐱", "मांजर", "Cat", "म"], ["⚙️", "यंत्र", "Machine", "य"], ["🛺", "रथ", "Chariot", "र"], ["🍋", "लिंबू", "Lemon", "ल"], ["🐅", "वाघ", "Tiger", "व"], ["🐚", "शंख", "Conch", "श"], ["⬡", "षट्कोण", "Hexagon", "ष"], ["🐇", "ससा", "Rabbit", "स"], ["🐘", "हत्ती", "Elephant", "ह"]],
kannada:[["🫒", "ಅಂಜೂರ", "Fig", "ಅ"], ["🐘", "ಆನೆ", "Elephant", "ಆ"], ["🐭", "ಇಲಿ", "Mouse", "ಇ"], ["🧅", "ಈರುಳ್ಳಿ", "Onion", "ಈ"], ["🧂", "ಉಪ್ಪು", "Salt", "ಉ"], ["🏡", "ಊರು", "Village", "ಊ"], ["🧘", "ಋಷಿ", "Sage", "ಋ"], ["🍃", "ಎಲೆ", "Leaf", "ಎ"], ["🪜", "ಏಣಿ", "Ladder", "ಏ"], ["🍦", "ಐಸ್ ಕ್ರೀಮ್", "Ice cream", "ಐ"], ["🐪", "ಒಂಟೆ", "Camel", "ಒ"], ["🍃", "ಓಲೆ", "Palm leaf", "ಓ"], ["💊", "ಔಷಧಿ", "Medicine", "ಔ"], ["👕", "ಅಂಗಿ", "Shirt", "ಅಂ"], ["🪷", "ಕಮಲ", "Lotus", "ಕ"], ["⚔️", "ಖಡ್ಗ", "Sword", "ಖ"], ["🕒", "ಗಡಿಯಾರ", "Clock", "ಗ"], ["🔔", "ಘಂಟೆ", "Bell", "ಘ"], ["🔤", "ಙಕಾರ", "Letter sound practice", "ಙ"], ["🌙", "ಚಂದ್ರ", "Moon", "ಚ"], ["☂️", "ಛತ್ರಿ", "Umbrella", "ಛ"], ["🦌", "ಜಿಂಕೆ", "Deer", "ಜ"], ["🏞️", "ಝರಿ", "Waterfall", "ಝ"], ["🔤", "ಞಕಾರ", "Letter sound practice", "ಞ"], ["🍅", "ಟೊಮೇಟೊ", "Tomato", "ಟ"], ["🏢", "ಠಾಣೆ", "Police station", "ಠ"], ["📦", "ಡಬ್ಬಿ", "Box", "ಡ"], ["🥁", "ಢಕ್ಕೆ", "Drum", "ಢ"], ["🔤", "ಣಕಾರ", "Letter sound practice", "ಣ"], ["🍽️", "ತಟ್ಟೆ", "Plate", "ತ"], ["🫖", "ಥರ್ಮಸ್", "Thermos", "ಥ"], ["🪔", "ದೀಪ", "Lamp", "ದ"], ["🏹", "ಧನುಸ್ಸು", "Bow", "ಧ"], ["🐶", "ನಾಯಿ", "Dog", "ನ"], ["🪁", "ಪಟ", "Kite", "ಪ"], ["🍎", "ಫಲ", "Fruit", "ಫ"], ["🍌", "ಬಾಳೆಹಣ್ಣು", "Banana", "ಬ"], ["🌍", "ಭೂಮಿ", "Earth", "ಭ"], ["🥭", "ಮಾವು", "Mango", "ಮ"], ["⚙️", "ಯಂತ್ರ", "Machine", "ಯ"], ["🛺", "ರಥ", "Chariot", "ರ"], ["🍋", "ಲಿಂಬೆ", "Lemon", "ಲ"], ["✈️", "ವಿಮಾನ", "Airplane", "ವ"], ["🐚", "ಶಂಖ", "Conch", "ಶ"], ["⬡", "ಷಟ್ಕೋನ", "Hexagon", "ಷ"], ["🍎", "ಸೇಬು", "Apple", "ಸ"], ["🍎", "ಹಣ್ಣು", "Fruit", "ಹ"]],
telugu:[["🍌", "అరటి", "Banana", "అ"], ["🐄", "ఆవు", "Cow", "ఆ"], ["🏠", "ఇల్లు", "House", "ఇ"], ["🪰", "ఈగ", "Fly", "ఈ"], ["🐿️", "ఉడుత", "Squirrel", "ఉ"], ["🛝", "ఊయల", "Swing", "ఊ"], ["🧘", "ఋషి", "Sage", "ఋ"], ["🐭", "ఎలుక", "Mouse", "ఎ"], ["🐘", "ఏనుగు", "Elephant", "ఏ"], ["🍦", "ఐస్ క్రీమ్", "Ice cream", "ఐ"], ["🐪", "ఒంటె", "Camel", "ఒ"], ["🚢", "ఓడ", "Ship", "ఓ"], ["💊", "ఔషధం", "Medicine", "ఔ"], ["🔢", "అంకె", "Number", "అం"], ["🖊️", "కలము", "Pen", "క"], ["⚔️", "ఖడ్గం", "Sword", "ఖ"], ["🕒", "గడియారం", "Clock", "గ"], ["🔔", "ఘంట", "Bell", "ఘ"], ["🔤", "ఙకారం", "Letter sound practice", "ఙ"], ["🐟", "చేప", "Fish", "చ"], ["☂️", "ఛత్రం", "Umbrella", "ఛ"], ["🦌", "జింక", "Deer", "జ"], ["🏞️", "ఝరి", "Waterfall", "ఝ"], ["🔤", "ఞకారం", "Letter sound practice", "ఞ"], ["🍅", "టమాటా", "Tomato", "ట"], ["🏢", "ఠాణా", "Police station", "ఠ"], ["📦", "డబ్బా", "Box", "డ"], ["🥁", "ఢమరుకం", "Drum", "ఢ"], ["🔤", "ణకారం", "Letter sound practice", "ణ"], ["🐢", "తాబేలు", "Turtle", "త"], ["🫖", "థర్మాస్", "Thermos", "థ"], ["🪔", "దీపం", "Lamp", "ద"], ["🏹", "ధనుస్సు", "Bow", "ధ"], ["🦊", "నక్క", "Fox", "న"], ["🍎", "పండు", "Fruit", "ప"], ["🍎", "ఫలం", "Fruit", "ఫ"], ["⚽", "బంతి", "Ball", "బ"], ["🏢", "భవనం", "Building", "భ"], ["🥭", "మామిడి", "Mango", "మ"], ["⚙️", "యంత్రం", "Machine", "య"], ["🛺", "రథం", "Chariot", "ర"], ["🍬", "లడ్డు", "Sweet", "ల"], ["🚗", "వాహనం", "Vehicle", "వ"], ["🐚", "శంఖం", "Conch", "శ"], ["⬡", "షట్కోణం", "Hexagon", "ష"], ["🍈", "సీతాఫలం", "Custard apple", "స"], ["🦢", "హంస", "Swan", "హ"]]
};
  let language='odia',index=0,pen='#176b3a',eraser=false,drawing=false,last=null;
  const msg=byId('kids-trace-feedback'),label=byId('kids-trace-language'),progress=byId('kids-trace-progress');
  const alphabetStrip=byId('kids-alphabet-strip'),scriptName=byId('kids-script-name');
  let canvasDpr=1;
  function clear(){
    const previous=ctx.getTransform();
    ctx.setTransform(1,0,0,1,0,0);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(previous);
    drawing=false;last=null;ctx.globalCompositeOperation='source-over';
  }
  let demoSlow=true,demoRunToken=0;
  const strokeLayer=byId('kids-trace-strokes');
  // Verified starter demonstrations are stored as separate strokes in board coordinates.
  // Unsupported letters deliberately do not fall back to misleading font-outline animation.
  /*
   * Handwriting lesson data.
   * Each character maps to ordered SVG centreline paths, not a font outline.
   * Status must be "reviewed" before a path is presented as a teaching standard.
   * The supplied Odia example is a visual draft based on the user's drawing and
   * is deliberately labelled "prototype" pending teacher/parent confirmation.
   */
  /*
   * Odia ଅ single-line handwriting prototype.
   * Each path is a pen centreline, never a font-outline contour.
   * Stroke order is sequential: left upper loop, right upper loop,
   * then the lower sweeping bowl and rising right stem.
   */
  const strokeLessons={
    odia:{
      'ଅ':{
        status:'prototype',
        source:'user-provided handwriting reference',
        strokes:[
          'M 246 112 C 225 112 211 98 211 82 C 211 63 226 49 248 49 C 270 49 286 63 286 82 C 286 99 271 112 250 112 C 237 112 226 108 218 101',
          'M 286 82 C 286 63 302 49 323 49 C 345 49 361 63 361 82 C 361 100 346 112 325 112 C 307 112 293 103 286 89',
          'M 219 112 C 197 126 185 149 185 176 C 185 211 207 231 241 231 C 282 231 321 218 348 195 C 369 177 381 154 381 126 L 381 51'
        ]
      }
    }
  };
  let demoTimer=null,demoPaused=false;
  function clearStrokeLayer(){if(strokeLayer)strokeLayer.replaceChildren();}
  function stopDemo(){
    demoRunToken++;
    if(demoTimer){clearTimeout(demoTimer);demoTimer=null;}
    guide.classList.remove('is-demonstrating','is-demo-paused','trace-run');
    demoPaused=false;clearStrokeLayer();
    const p=byId('kids-trace-pause');
    if(p){p.disabled=true;p.textContent='Ⅱ Pause';}
  }
  const wait=ms=>new Promise(resolve=>{demoTimer=setTimeout(resolve,ms);});
  async function runStrokeLesson(token,strokes){
    const speed=demoSlow?1:1.8;
    for(let i=0;i<strokes.length;i++){
      if(token!==demoRunToken)return;
      while(demoPaused){await wait(80);if(token!==demoRunToken)return;}
      const pts=strokes[i];
      const path=document.createElementNS('http://www.w3.org/2000/svg','path');
      path.setAttribute('d',pts);
      path.setAttribute('class','kids-active-stroke');
      strokeLayer.append(path);
      const len=path.getTotalLength();
      path.style.strokeDasharray=String(len);
      path.style.strokeDashoffset=String(len);
      const marker=document.createElementNS('http://www.w3.org/2000/svg','circle');
      marker.setAttribute('r','8');marker.setAttribute('class','kids-stroke-marker');
      strokeLayer.append(marker);
      const duration=(demoSlow?2100:1200)*speed/1.8;
      const started=Date.now();
      await new Promise(resolve=>{
        const frame=()=>{
          if(token!==demoRunToken){resolve();return;}
          if(demoPaused){demoTimer=setTimeout(frame,80);return;}
          const t=Math.min(1,(Date.now()-started)/duration);
          path.style.strokeDashoffset=String(len*(1-t));
          const pt=path.getPointAtLength(len*t);
          marker.setAttribute('cx',pt.x);marker.setAttribute('cy',pt.y);
          if(t<1)demoTimer=setTimeout(frame,24);else resolve();
        };frame();
      });
      if(token!==demoRunToken)return;
      marker.remove();
      if(i<strokes.length-1)await wait(demoSlow?500:250);
    }
    if(token===demoRunToken){
      demoTimer=null;guide.classList.remove('is-demonstrating','is-demo-paused');
      const p=byId('kids-trace-pause');if(p){p.disabled=true;p.textContent='Ⅱ Pause';}
      if(msg)msg.textContent='Demonstration complete. Now trace the letter yourself.';
    }
  }
  function startDemo(){
    stopDemo();
    const letter=languages[language].chars[index];
    const lessonData=strokeLessons[language]?.[letter];
    const lesson=lessonData?.strokes;
    if(!lesson){
      if(msg)msg.textContent='A single-line handwriting lesson is not available for this letter yet. You can still practise drawing, but no stroke-order demonstration is shown.';
      return;
    }
    const token=demoRunToken;
    guide.classList.add('is-demonstrating');
    const pause=byId('kids-trace-pause');if(pause){pause.disabled=false;pause.textContent='Ⅱ Pause';}
    if(msg)msg.textContent=lessonData.status==='prototype'?'Prototype demonstration: please confirm the stroke order before using this as a handwriting standard.':'Watch stroke 1, then the next stroke. Follow the moving dot.';
    runStrokeLesson(token,lesson);
  }

  function drawCenterlineGuide(letter){
    if(!centerline)return;
    centerline.replaceChildren();
    const lesson=strokeLessons[language]?.[letter];
    if(!lesson)return;
    const ns='http://www.w3.org/2000/svg';
    lesson.strokes.forEach((d,i)=>{
      const path=document.createElementNS(ns,'path');
      path.setAttribute('d',d);
      path.setAttribute('class','kids-centerline-path');
      centerline.append(path);
      const startPoint=path.getPointAtLength(0);
      const dot=document.createElementNS(ns,'circle');
      dot.setAttribute('cx',startPoint.x);dot.setAttribute('cy',startPoint.y);
      dot.setAttribute('r','5');dot.setAttribute('class','kids-centerline-start');
      centerline.append(dot);
      const number=document.createElementNS(ns,'text');
      number.setAttribute('x',startPoint.x+9);number.setAttribute('y',startPoint.y-8);
      number.setAttribute('class','kids-centerline-number');number.textContent=String(i+1);
      centerline.append(number);
    });
  }

  function render(){stopDemo();const list=languages[language].chars;
    if(scriptName)scriptName.textContent=languages[language].script||languages[language].name;
    if(alphabetStrip){alphabetStrip.replaceChildren();
      const addGroup=(heading,letters)=>{const section=document.createElement('section');section.className='kids-alphabet-group';const h=document.createElement('h4');h.className='kids-alphabet-group-title';h.textContent=heading;const grid=document.createElement('div');grid.className='kids-alphabet-group-grid';letters.forEach(ch=>{const i=list.indexOf(ch);if(i<0)return;const b=document.createElement('button');b.type='button';b.className='kids-alphabet-letter'+(i===index?' is-current':'');b.textContent=ch;b.setAttribute('aria-label','Select letter '+ch);b.setAttribute('aria-pressed',String(i===index));b.addEventListener('click',()=>{index=i;render();});grid.append(b);});section.append(h,grid);alphabetStrip.append(section);};
      if(language==='odia'){addGroup('ସ୍ୱରବର୍ଣ୍ଣ · Vowels',languages.odia.vowels);addGroup('ଅନ୍ୟାନ୍ୟ ଚିହ୍ନ · Other signs',languages.odia.otherSigns);addGroup('ବ୍ୟଞ୍ଜନବର୍ଣ୍ଣ · Consonants',languages.odia.consonants);}
      else list.forEach((ch,i)=>{const b=document.createElement('button');b.type='button';b.className='kids-alphabet-letter'+(i===index?' is-current':'');b.textContent=ch;b.setAttribute('aria-label','Select letter '+ch);b.setAttribute('aria-pressed',String(i===index));b.addEventListener('click',()=>{index=i;render();});alphabetStrip.append(b);});
    }
if(glyph)glyph.textContent=list[index];if(motion)motion.textContent=list[index];label.textContent=`${languages[language].name} tracing`;progress.textContent=`Letter ${index+1} of ${list.length}`;const tracedLetter=list[index];drawCenterlineGuide(tracedLetter);guide.classList.remove('has-centerline');const word=words[language].find(w=>w[3]===tracedLetter.toLocaleUpperCase());byId('kids-word-letter').textContent=tracedLetter;byId('kids-word-picture').textContent=word?word[0]:'🔤';byId('kids-word-picture').setAttribute('aria-label',word?word[2]+' picture':'No matching example available for '+tracedLetter);byId('kids-word-native').textContent=word?word[1]:'Let’s practise this letter';byId('kids-word-english').textContent=word?word[2]:'A matching word will be added for this letter.';document.querySelectorAll('[data-language]').forEach(b=>{const active=b.dataset.language===language;b.classList.toggle('is-active',active);b.setAttribute('aria-pressed',String(active));});clear();if(msg)msg.textContent='Draw over the letter with your finger or mouse, or listen to its pronunciation.';}
  document.querySelectorAll('[data-language]').forEach(b=>b.addEventListener('click',()=>{if(!languages[b.dataset.language])return;language=b.dataset.language;index=0;render();}));
  byId('kids-trace-next')?.addEventListener('click',()=>{index=(index+1)%languages[language].chars.length;render();});
  byId('kids-trace-prev')?.addEventListener('click',()=>{index=(index-1+languages[language].chars.length)%languages[language].chars.length;render();});
  byId('kids-trace-show')?.addEventListener('click',startDemo);
  byId('kids-trace-replay')?.addEventListener('click',startDemo);
  byId('kids-trace-pause')?.addEventListener('click',()=>{
    demoPaused=!demoPaused;
    guide.classList.toggle('is-demo-paused',demoPaused);
    byId('kids-trace-pause').textContent=demoPaused?'▶ Resume':'Ⅱ Pause';
  });
  byId('kids-trace-speed')?.addEventListener('click',()=>{
    demoSlow=!demoSlow;
    byId('kids-trace-speed').textContent=demoSlow?'🐢 Slow: On':'⚡ Normal: On';
    if(guide.classList.contains('is-demonstrating'))startDemo();
  });
  byId('kids-trace-clear')?.addEventListener('click',()=>{stopDemo();clear();if(msg)msg.textContent='Explore the letter and listen to its pronunciation.';});
  function speak(text,lang,rate=0.85){if(!('speechSynthesis'in window)){if(msg)msg.textContent='Audio is not supported by this browser. Try a recent Chrome browser.';return;}window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=lang;u.rate=rate;const voices=window.speechSynthesis.getVoices();const v=voices.find(x=>x.lang.toLowerCase().startsWith(lang.toLowerCase()));if(v)u.voice=v;u.onstart=()=>{if(msg)msg.textContent='Playing pronunciation…';};u.onerror=()=>{if(msg)msg.textContent='This device may not have a voice installed for this language.';};u.onend=()=>{if(msg)msg.textContent='Listen again or continue tracing.';};window.speechSynthesis.speak(u);}
  const voiceCodes={odia:'or-IN',english:'en-IN',hindi:'hi-IN',kannada:'kn-IN',telugu:'te-IN',marathi:'mr-IN'};
  function currentMatchingWord(){const letter=languages[language].chars[index];return words[language].find(w=>w[3]===letter.toLocaleUpperCase());}
  byId('kids-audio-native')?.addEventListener('click',()=>{const w=currentMatchingWord();if(w)speak(w[1],voiceCodes[language]);else if(msg)msg.textContent='No matching word is available for this letter yet.';});
  byId('kids-audio-english')?.addEventListener('click',()=>{const w=currentMatchingWord();if(w)speak(w[2],'en-IN');else if(msg)msg.textContent='No matching word is available for this letter yet.';});
  byId('kids-audio-slow')?.addEventListener('click',()=>{const w=currentMatchingWord();if(w)speak(w[1],voiceCodes[language],0.58);else if(msg)msg.textContent='No matching word is available for this letter yet.';});
  document.querySelectorAll('[data-pen-color]').forEach(b=>b.addEventListener('click',()=>{pen=b.dataset.penColor;eraser=false;document.querySelectorAll('[data-pen-color]').forEach(x=>{const on=x===b;x.classList.toggle('is-selected',on);x.setAttribute('aria-pressed',String(on));});byId('kids-trace-eraser')?.setAttribute('aria-pressed','false');if(msg)msg.textContent='Pen selected. Happy tracing!';}));
  byId('kids-trace-eraser')?.addEventListener('click',()=>{eraser=true;document.querySelectorAll('[data-pen-color]').forEach(x=>{x.classList.remove('is-selected');x.setAttribute('aria-pressed','false');});byId('kids-trace-eraser').setAttribute('aria-pressed','true');if(msg)msg.textContent='Eraser selected. Draw over your marks to erase.';});
  // Draw in CSS-pixel coordinates. The transform maps those coordinates to
  // the high-DPI backing store, preventing invisible/off-board strokes.
  function canvasPoint(e){
    const r=canvas.getBoundingClientRect();
    return {x:e.clientX-r.left,y:e.clientY-r.top};
  }
  function preparePen(){
    const r=canvas.getBoundingClientRect();
    const sx=canvas.width/(r.width||1), sy=canvas.height/(r.height||1);
    ctx.setTransform(sx,0,0,sy,0,0);
    ctx.globalCompositeOperation=eraser?'destination-out':'source-over';
    ctx.strokeStyle=pen;ctx.fillStyle=pen;
    ctx.lineWidth=eraser?34:11;
    ctx.lineCap='round';ctx.lineJoin='round';
  }
  canvas.style.pointerEvents='auto';
  canvas.style.touchAction='none';
  canvas.style.userSelect='none';
  guide.style.pointerEvents='none';
  function paintSegment(from,to){
    preparePen();
    if(Math.hypot(to.x-from.x,to.y-from.y)<0.5){
      ctx.beginPath();ctx.arc(to.x,to.y,ctx.lineWidth/2,0,Math.PI*2);ctx.fill();
    }else{
      ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();
    }
  }
  canvas.addEventListener('pointerdown',e=>{
    if(e.pointerType==='mouse'&&e.button!==0)return;
    e.preventDefault();stopDemo();drawing=true;last=canvasPoint(e);
    try{canvas.setPointerCapture(e.pointerId);}catch(_){}
    paintSegment(last,last);
    if(msg)msg.textContent=eraser?'Erasing your marks…':'Tracing! Keep your finger or mouse on the letter.';
  },{passive:false});
  canvas.addEventListener('pointermove',e=>{
    if(!drawing)return;
    e.preventDefault();
    const p=canvasPoint(e);paintSegment(last,p);last=p;
  },{passive:false});
  const stop=()=>{drawing=false;last=null;};
  canvas.addEventListener('pointerup',stop);
  canvas.addEventListener('pointercancel',stop);
  canvas.addEventListener('lostpointercapture',stop);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function sizeCanvas(){
    const r=canvas.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(r.width*dpr),h=Math.round(r.height*dpr);
    if(canvas.width===w && canvas.height===h)return;
    let saved=null;
    if(canvas.width>0&&canvas.height>0){
      saved=document.createElement('canvas');
      saved.width=canvas.width;saved.height=canvas.height;
      saved.getContext('2d').drawImage(canvas,0,0);
    }
    canvas.width=w;canvas.height=h;
    const next=canvas.getContext('2d');
    next.setTransform(1,0,0,1,0,0);
    next.lineCap='round';next.lineJoin='round';
    if(saved)next.drawImage(saved,0,0,w,h);
  }
  sizeCanvas();
  if('ResizeObserver'in window)new ResizeObserver(()=>{sizeCanvas();}).observe(canvas);
  window.addEventListener('orientationchange',()=>requestAnimationFrame(sizeCanvas));
  render();
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initKidsCorner,{once:true});else initKidsCorner();
})();