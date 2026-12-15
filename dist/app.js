const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const state = JSON.parse(localStorage.getItem('forge-state') || '{"protein":0,"calories":0,"water":0,"logs":[],"streak":0,"weight":"62.0","completed":[]}');
state.completed ||= [];
const proteinGoal = 100, calorieGoal = 2600, today = new Date();
const dayName = today.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase();
const mealPlan = [
  {id:'water',time:'08:00',title:'Wake + hydrate',detail:'Water first. Then your usual hot milk + coffee. Nothing here is auto-completed.',protein:8,calories:150,kind:'drink'},
  {id:'breakfast',time:'10:30',title:'Proper breakfast',detail:'3-egg bread omelette with 2 slices of bread. Keep it familiar and not greasy.',protein:25,calories:460,kind:'meal'},
  {id:'bridge',time:'12:45',title:'Bridge the long gap',detail:'2 dates + a small mixed handful of soaked almonds, cashews and raisins.',protein:6,calories:260,kind:'snack'},
  {id:'lunch',time:'15:00',title:'Home lunch',detail:'2 rotis + vegetable + a paneer serving. Add rice if you are still genuinely hungry.',protein:27,calories:650,kind:'meal'},
  {id:'preworkout',time:'18:15',title:'Pre-workout fuel',detail:'2 slices bread + 2 dates + water. Light enough to train at 19:30.',protein:7,calories:280,kind:'snack'},
  {id:'workout',time:'19:30',title:'Foundation training',detail:'Full-body re-entry session. Controlled reps; do not chase failure today.',kind:'workout'},
  {id:'dinner',time:'22:00',title:'Recovery dinner',detail:'150 g chicken + 2 rotis + vegetables. This is one of your 3 chicken days.',protein:43,calories:700,kind:'meal'},
  {id:'topup',time:'23:30',title:'Only if genuinely hungry',detail:'Your usual hot milk. Skip it if you feel too full; do not force-feed.',protein:8,calories:150,kind:'drink'}
];
const manualMeals = [
  {name:'3-egg bread omelette', type:'Breakfast', protein:25, calories:460},
  {name:'Poha with cashews', type:'Breakfast', protein:10, calories:390},
  {name:'Paneer paratha', type:'Breakfast', protein:22, calories:570},
  {name:'Roti, paneer & vegetables', type:'Lunch', protein:27, calories:650},
  {name:'Chicken, roti & vegetables', type:'Dinner', protein:43, calories:700},
  {name:'Dates + almonds/cashews', type:'Snack', protein:6, calories:260},
  {name:'Bread + dates pre-workout', type:'Snack', protein:7, calories:280}
];
const workout = [
  ['Leg press','2 × 10','Start lighter than you think'],
  ['Machine chest press','2 × 10','Controlled, no grinding reps'],
  ['Neutral-grip lat pulldown','2 × 10','Smooth shoulders and ribs down'],
  ['Seated leg curl','2 × 12','Pause and control'],
  ['Pallof press','2 × 10 / side','Brace; no back pain']
];
const reentryWeek = [
  ['TUE','Full body A','Leg press · Chest press · Pulldown · Leg curl · Core'],
  ['WED','Recovery + steps','20–30 min easy walk · Mobility · Hydration'],
  ['THU','Full body B','Goblet squat · Incline DB press · Supported row · Hip thrust'],
  ['FRI','Recovery + mobility','Easy walk · Hip/ankle mobility · Early sleep'],
  ['SAT','Short full body','Light leg press · Push-up · Cable row · Warm-up strides'],
  ['SUN','Cricket','Match warm-up · Bowl gradually · Log soreness'],
  ['MON','Rest or easy walk','Review weight, digestion, sleep and readiness']
];
function save(){localStorage.setItem('forge-state',JSON.stringify(state));}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function countAction(){state.streak=Math.max(1,state.streak||0);}
function renderTotals(){
  $('#protein-value').textContent=state.protein;$('#protein-sub').textContent=state.protein;
  $('#calorie-value').textContent=state.calories.toLocaleString();$('#calorie-sub').textContent=state.calories.toLocaleString();$('#water-value').textContent=state.water;
  $('.protein').style.setProperty('--pct',`${Math.min(100,state.protein/proteinGoal*100)}%`);
  $('.calories').style.setProperty('--pct',`${Math.min(100,state.calories/calorieGoal*100)}%`);
  $('.water').style.setProperty('--pct',`${Math.min(100,state.water/8*100)}%`);
}
function renderToday(){
  $('#date-label').textContent=today.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}).toUpperCase();
  $('#today-kicker').textContent=`${dayName} / FOUNDATION WEEK`;$('#workout-kicker').textContent='19:30 • FULL-BODY RE-ENTRY';
  $('#timeline').innerHTML=mealPlan.map(item=>`<button class="time-item ${item.id==='preworkout'?'focus':''} ${state.completed.includes(item.id)?'done':''}" data-task="${item.id}"><time>${item.time}</time><span class="timeline-dot">${state.completed.includes(item.id)?'✓':''}</span><strong>${item.title}</strong><small>${item.detail}</small></button>`).join('');
  $('#workout-list').innerHTML=workout.map(([name,sets,note],i)=>`<label><input type="checkbox" data-exercise="${i}"><span>${name}<small class="exercise-note">${note}</small></span><em>${sets}</em></label>`).join('');
  $('#meal-chart').innerHTML=mealPlan.filter(item=>item.kind!=='workout').map(item=>`<div class="meal-row"><time>${item.time}</time><div><strong>${item.title}</strong><p>${item.detail}</p></div><button class="log-plan" data-plan="${item.id}">${state.completed.includes(item.id)?'Logged':'Log this'}</button></div>`).join('');
}
function renderLog(){
  $('#weight-input').value=state.weight||'62.0';$('#streak').textContent=`${state.streak||0} days`;
  const log=$('#food-log');log.innerHTML=state.logs.length?state.logs.map(x=>`<div class="log-entry"><span>${x.name}<small> · ${x.portion}</small></span><b>${x.calories} kcal</b></div>`).join(''):'<p class="muted">Nothing logged yet.</p>';
}
function render(){renderTotals();renderToday();renderLog();}
function logFood(item,portion='Planned'){
  if(state.completed.includes(item.id))return toast('Already logged.');
  state.protein+=item.protein||0;state.calories+=item.calories||0;state.logs.unshift({name:item.title,portion,protein:item.protein||0,calories:item.calories||0});state.completed.push(item.id);countAction();save();render();toast(`${item.title} logged.`);
}
function setView(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('.mobile-menu').addEventListener('click',()=>toast('Use the bottom navigation on mobile.'));
$('#timeline').addEventListener('click',e=>{const b=e.target.closest('.time-item');if(!b)return;const item=mealPlan.find(x=>x.id===b.dataset.task);if(item.kind==='workout')return setView('plan');logFood(item);});
$('#meal-chart').addEventListener('click',e=>{const b=e.target.closest('[data-plan]');if(b)logFood(mealPlan.find(x=>x.id===b.dataset.plan));});
$$('[data-water]').forEach(b=>b.addEventListener('click',()=>{state.water=Math.min(8,state.water+Number(b.dataset.water));countAction();save();render();toast('Hydration logged');}));
$$('.moods button').forEach(b=>b.addEventListener('click',()=>{$$('.moods button').forEach(x=>x.classList.remove('active'));b.classList.add('active');toast(`Feeling ${b.dataset.mood.toLowerCase()} — logged.`)}));
$('#start-workout').addEventListener('click',()=>{const modal=$('#modal');$('#modal-content').innerHTML='<p class="eyebrow lime">FOUNDATION SESSION A</p><h2>Start controlled.</h2><p class="muted">This is intentionally not a max-out session. Use loads you can control cleanly. Stop if your back pain returns or form changes.</p><button class="primary full" id="finish-session">Finish and log</button>';modal.showModal();$('#finish-session').onclick=()=>{modal.close();if(!state.completed.includes('workout'))state.completed.push('workout');countAction();save();render();toast('Session logged. Dinner is next.')}});
$('#log-weight').addEventListener('click',()=>setView('progress'));
$('#save-weight').addEventListener('click',()=>{state.weight=$('#weight-input').value;save();toast(`Weigh-in saved: ${state.weight} kg`)});
$('#check-in').addEventListener('click',()=>{const modal=$('#modal');$('#modal-content').innerHTML='<p class="eyebrow lime">DAILY CHECK-IN</p><h2>Keep this honest.</h2><div class="modal-list"><button data-check="Digestion was fine">Digestion was fine</button><button data-check="Low energy today">Low energy today</button><button data-check="Sleep needs work">Sleep needs work</button></div>';modal.showModal();$$('[data-check]',modal).forEach(b=>b.onclick=()=>{modal.close();toast(b.dataset.check+' — noted.')})});
$('.close').addEventListener('click',()=>$('#modal').close());
const picker=$('#meal-picker');manualMeals.forEach((m,i)=>{const b=document.createElement('button');b.className='meal-option'+(!i?' active':'');b.dataset.meal=i;b.innerHTML=`<strong>${m.name}</strong><small>${m.type} · ${m.protein}g protein · ${m.calories} kcal</small>`;picker.appendChild(b)});
picker.addEventListener('click',e=>{const b=e.target.closest('.meal-option');if(!b)return;$$('.meal-option').forEach(x=>x.classList.remove('active'));b.classList.add('active')});
$('#log-meal').addEventListener('click',()=>{const chosen=manualMeals[Number($('.meal-option.active').dataset.meal)],portion=$('#portion').value,ratio={Light:.75,Regular:1,Large:1.25}[portion],log={...chosen,portion,protein:Math.round(chosen.protein*ratio),calories:Math.round(chosen.calories*ratio)};state.protein+=log.protein;state.calories+=log.calories;state.logs.unshift(log);countAction();save();render();toast(`${log.name} added to today`)});
$('#warmup').addEventListener('click',()=>{let seconds=300;const modal=$('#modal');$('#modal-content').innerHTML='<p class="eyebrow lime">BOWLING WARM-UP</p><h2 id="timer">05:00</h2><p class="muted">Easy movement first. Build gradually; no max-effort first ball.</p>';modal.showModal();const timer=setInterval(()=>{seconds--;const m=String(Math.floor(seconds/60)).padStart(2,'0'),s=String(seconds%60).padStart(2,'0');$('#timer').textContent=`${m}:${s}`;if(seconds<=0){clearInterval(timer);toast('Warm-up complete. Start easy.')}},1000);});
$('#split-grid').innerHTML=reentryWeek.map(d=>`<article class="card day-card ${d[0]===dayName.slice(0,3)?'featured':''}"><p class="day">${d[0]}</p><h2>${d[1]}</h2><ul>${d[2].split(' · ').map(x=>`<li>${x}</li>`).join('')}</ul><button class="${d[0]===dayName.slice(0,3)?'primary':'secondary'}">${d[0]===dayName.slice(0,3)?'Today’s session':'View session'}</button></article>`).join('');
render();
