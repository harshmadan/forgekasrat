const $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)];
const state=JSON.parse(localStorage.getItem('forge-state')||'{}');
Object.assign(state,{protein:state.protein||0,calories:state.calories||0,water:state.water||0,logs:state.logs||[],streak:state.streak||0,weight:state.weight||'62.0',completed:state.completed||[],customExercises:state.customExercises||[],phase:state.phase||'foundation',foundationSessions:state.foundationSessions||0,nextSessions:state.nextSessions||[]});
const today=new Date(),day=today.getDay(),dayName=today.toLocaleDateString('en-US',{weekday:'long'}).toUpperCase(),proteinGoal=100,calorieGoal=2600;
const dayRules={0:{eggs:true,chicken:false},1:{eggs:true,chicken:true},2:{eggs:false,chicken:false},3:{eggs:true,chicken:true},4:{eggs:true,chicken:false},5:{eggs:true,chicken:true},6:{eggs:false,chicken:false}};
const library=[
 {name:'Barbell bench press',focus:'chest'},{name:'Incline dumbbell press',focus:'chest'},{name:'Machine chest press',focus:'chest'},
 {name:'Lat pulldown',focus:'pull'},{name:'Seated cable row',focus:'pull'},{name:'Assisted pull-up',focus:'pull'},
 {name:'Leg press',focus:'lower'},{name:'Seated leg curl',focus:'lower'},{name:'Goblet squat',focus:'lower'},{name:'Hip thrust',focus:'lower'},
 {name:'Machine shoulder press',focus:'shoulders'},{name:'Lateral raise',focus:'shoulders'},{name:'Pallof press',focus:'core'}
];
const foundation=[
 {name:'Leg press',focus:'lower',sets:'2 × 10',note:'Start lighter than you think'},
 {name:'Machine chest press',focus:'chest',sets:'2 × 10',note:'Controlled, no grinding reps'},
 {name:'Neutral-grip lat pulldown',focus:'pull',sets:'2 × 10',note:'Smooth shoulders and ribs down'},
 {name:'Seated leg curl',focus:'lower',sets:'2 × 12',note:'Pause and control'},
 {name:'Pallof press',focus:'core',sets:'2 × 10 / side',note:'Brace; no back pain'}
];
function save(){localStorage.setItem('forge-state',JSON.stringify(state))}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600)}
function idFor(x){return `plan-${x.id}`}
function mealPlan(){
 const r=dayRules[day]||dayRules[2], breakfast=r.eggs?{title:'Proper breakfast',detail:'3-egg bread omelette with 2 slices of bread. Keep it familiar and not greasy.',protein:25,calories:460}:{title:'Proper breakfast',detail:'Poha with cashews + your usual hot milk. Tuesday stays egg-free.',protein:18,calories:480};
 const dinner=r.chicken?{title:'Recovery dinner',detail:'150 g chicken + 2 rotis + vegetables. This is one of your 3 chicken days.',protein:43,calories:700}:{title:'Recovery dinner',detail:'Paneer + 2 rotis + vegetables. Today is chicken-free.',protein:30,calories:650};
 return [
  {id:'water',time:'08:00',title:'Wake + hydrate',detail:'Water first. Then your usual hot milk + coffee. Nothing is auto-completed.',protein:8,calories:150,kind:'drink'},
  {id:'breakfast',time:'10:30',...breakfast,kind:'meal'},
  {id:'bridge',time:'12:45',title:'Bridge the long gap',detail:'2 dates + a small mixed handful of soaked almonds, cashews and raisins.',protein:6,calories:260,kind:'snack'},
  {id:'lunch',time:'15:00',title:'Home lunch',detail:'2 rotis + vegetable + a paneer serving. Add rice only if you are still genuinely hungry.',protein:27,calories:650,kind:'meal'},
  {id:'preworkout',time:'18:15',title:'Pre-workout fuel',detail:'2 slices bread + 2 dates + water. Light enough to train at 19:30.',protein:7,calories:280,kind:'snack'},
  {id:'workout',time:'19:30',title:state.phase==='foundation'?'Foundation training':'Strength training',detail:state.phase==='foundation'?'Full-body re-entry session. Controlled reps; do not chase failure today.':'Your editable strength session. Log what you actually do.',kind:'workout'},
  {id:'dinner',time:'22:00',...dinner,kind:'meal'},
  {id:'topup',time:'23:30',title:'Only if genuinely hungry',detail:'Your usual hot milk. Skip it if you feel too full; do not force-feed.',protein:8,calories:150,kind:'drink'}
 ];}
function sessionExercises(){return state.customExercises.length?state.customExercises:foundation}
function focusOf(exercises=sessionExercises()){return [...new Set(exercises.map(x=>x.focus))]}
function upcoming(){
 const f=focusOf(),order=f.includes('chest')?['Lower strength','Pull strength','Recovery / mobility','Chest + shoulders strength','Lower + core']:
 f.includes('lower')?['Pull strength','Chest strength','Recovery / mobility','Lower strength','Upper strength']:
 f.includes('pull')?['Lower strength','Chest + shoulders strength','Recovery / mobility','Pull strength','Lower + core']:
 ['Chest strength','Lower strength','Recovery / mobility','Pull strength','Full body'];
 return order.map((name,i)=>({name,detail:name.includes('Recovery')?'Walk, mobility, hydration and sleep.':name.includes('Lower')?'Leg press · leg curl · split squat · core':name.includes('Pull')?'Pulldown · row · rear delt · curls':'Press variation · row/pulldown · accessories'}));
}
function renderTotals(){ $('#protein-value').textContent=state.protein;$('#protein-sub').textContent=state.protein;$('#calorie-value').textContent=state.calories.toLocaleString();$('#calorie-sub').textContent=state.calories.toLocaleString();$('#water-value').textContent=state.water;$('.protein').style.setProperty('--pct',`${Math.min(100,state.protein/proteinGoal*100)}%`);$('.calories').style.setProperty('--pct',`${Math.min(100,state.calories/calorieGoal*100)}%`);$('.water').style.setProperty('--pct',`${Math.min(100,state.water/8*100)}%`)}
function renderToday(){
 const meals=mealPlan();$('#date-label').textContent=today.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}).toUpperCase();$('#today-kicker').textContent=`${dayName} / ${state.phase==='foundation'?'FOUNDATION WEEK':'STRENGTH BLOCK'}`;$('#workout-kicker').textContent=state.phase==='foundation'?'19:30 • FULL-BODY RE-ENTRY':'19:30 • EDITABLE STRENGTH SESSION';
 $('#timeline').innerHTML=meals.map(x=>`<button class="time-item ${x.id==='preworkout'?'focus':''} ${state.completed.includes(idFor(x))?'done':''}" data-task="${x.id}"><time>${x.time}</time><span class="timeline-dot">${state.completed.includes(idFor(x))?'✓':''}</span><strong>${x.title}</strong><small>${x.detail}</small></button>`).join('');
 $('#workout-list').innerHTML=sessionExercises().map((x,i)=>`<label><input type="checkbox" data-exercise="${i}"><span>${x.name}<small class="exercise-note">${x.note||'Custom exercise'}</small></span><em>${x.sets||'3 × 8–10'}</em></label>`).join('');
 $('#meal-chart').innerHTML=meals.filter(x=>x.kind!=='workout').map(x=>`<div class="meal-row"><time>${x.time}</time><div><strong>${x.title}</strong><p>${x.detail}</p></div><button class="log-plan" data-plan="${x.id}">${state.completed.includes(idFor(x))?'Logged':'Log this'}</button></div>`).join('');
}
function renderLog(){ $('#weight-input').value=state.weight;$('#streak').textContent=`${state.streak} days`;$('#food-log').innerHTML=state.logs.length?state.logs.map((x,i)=>`<div class="log-entry"><span>${x.name}<small> · ${x.portion}</small></span><b>${x.calories} kcal</b><button class="remove-log" data-log="${i}" aria-label="Delete ${x.name}">×</button></div>`).join(''):'<p class="muted">Nothing logged yet.</p>';}
function renderPlan(){
 const f=focusOf(), isFoundation=state.phase==='foundation';$('#phase-label').textContent=isFoundation?`FOUNDATION • ${state.foundationSessions}/2 SESSIONS LOGGED`:'STRENGTH BLOCK • ADAPTIVE';$('#phase-copy').textContent=isFoundation?'Two controlled full-body sessions with at least one recovery day between them. Then you can start the strength block.':'The upcoming order changes from what you logged. It avoids hammering the same focus on consecutive days.';$('#custom-focus').textContent=f.length?f.join(' + '):'Foundation';
 $('#editable-workout-list').innerHTML=sessionExercises().map((x,i)=>`<label><span>${x.name}<small class="exercise-note">${x.focus} focus · ${x.note||'custom'}</small></span><em>${x.sets||'3 × 8–10'}</em><button class="remove-exercise" data-remove-exercise="${i}">Remove</button></label>`).join('');
 $('#plan-rule').textContent=f.includes('chest')?'Chest work logged: the generator will schedule lower body next.':f.includes('lower')?'Lower work logged: the generator will schedule pull next.':'Choose an exercise. The generator uses its focus to order the following sessions.';
 const cards=isFoundation?[{name:'Session A • Full body',detail:'Leg press · chest press · pulldown · leg curl · core'},{name:'Recovery day',detail:'Easy walk, mobility, hydration, sleep'},{name:'Session B • Full body',detail:'Goblet squat · incline press · supported row · hip thrust'}]:(state.nextSessions.length?state.nextSessions:upcoming());
 $('#split-grid').innerHTML=cards.map((x,i)=>`<article class="card day-card ${i===0?'featured':''}"><p class="day">${i===0?'NEXT':`SESSION ${i+1}`}</p><h2>${x.name}</h2><ul>${x.detail.split(' · ').map(a=>`<li>${a}</li>`).join('')}</ul><button class="${i===0?'primary':'secondary'}">${i===0?(isFoundation?'Complete then recover':'Next up'):'Planned'}</button></article>`).join('');
}
function render(){renderTotals();renderToday();renderLog();renderPlan();}
function logFood(x,portion='Planned'){const key=idFor(x);if(state.completed.includes(key))return toast('Already logged.');state.protein+=x.protein||0;state.calories+=x.calories||0;state.logs.unshift({name:x.title,portion,protein:x.protein||0,calories:x.calories||0,key});state.completed.push(key);state.streak=Math.max(1,state.streak);save();render();toast(`${x.title} logged.`)}
function deleteLog(i){const x=state.logs[i];state.protein=Math.max(0,state.protein-(x.protein||0));state.calories=Math.max(0,state.calories-(x.calories||0));state.logs.splice(i,1);if(x.key)state.completed=state.completed.filter(k=>k!==x.key);save();render();toast('Logged meal removed.')}
function setView(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});}
function openExercisePicker(){
 const modal=$('#modal');modal.showModal();$('#modal-content').innerHTML='<p class="eyebrow lime">ADD TO TODAY’S SESSION</p><h2>Search exercises</h2><input class="exercise-search" id="exercise-search" placeholder="Search chest, row, leg…" autofocus><div class="modal-list" id="exercise-results"></div>';
 const draw=q=>$('#exercise-results').innerHTML=library.filter(x=>x.name.toLowerCase().includes(q.toLowerCase())||x.focus.includes(q.toLowerCase())).map((x,i)=>`<button data-library="${library.indexOf(x)}"><strong>${x.name}</strong><small> · ${x.focus}</small></button>`).join('')||'<p class="muted">No matching exercise.</p>';
 draw('');$('#exercise-search').oninput=e=>draw(e.target.value);$('#exercise-results').onclick=e=>{const b=e.target.closest('[data-library]');if(!b)return;const x=library[Number(b.dataset.library)];if(state.customExercises.some(v=>v.name===x.name))return toast('Already in today’s session.');state.customExercises.push({...x,sets:'3 × 8–10',note:'Added by you'});save();modal.close();render();toast(`${x.name} added. Regenerate to update upcoming days.`)};
}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));$('.mobile-menu').onclick=()=>toast('Use the bottom navigation on mobile.');
$('#timeline').onclick=e=>{const b=e.target.closest('.time-item');if(!b)return;const x=mealPlan().find(v=>v.id===b.dataset.task);if(x.kind==='workout')return setView('plan');logFood(x)};
$('#meal-chart').onclick=e=>{const b=e.target.closest('[data-plan]');if(b)logFood(mealPlan().find(v=>v.id===b.dataset.plan))};
$('#food-log').onclick=e=>{const b=e.target.closest('[data-log]');if(b)deleteLog(Number(b.dataset.log))};
$$('[data-water]').forEach(b=>b.onclick=()=>{state.water=Math.min(8,state.water+Number(b.dataset.water));state.streak=Math.max(1,state.streak);save();render();toast('Hydration logged');});
$$('.moods button').forEach(b=>b.onclick=()=>{$$('.moods button').forEach(x=>x.classList.remove('active'));b.classList.add('active');toast(`Feeling ${b.dataset.mood.toLowerCase()} — logged.`)});
$('#start-workout').onclick=()=>{const modal=$('#modal');modal.showModal();$('#modal-content').innerHTML=`<p class="eyebrow lime">${state.phase==='foundation'?'FOUNDATION SESSION':'STRENGTH SESSION'}</p><h2>Start controlled.</h2><p class="muted">Use loads you can control cleanly. Stop if your back pain returns or form changes.</p><button class="primary full" id="finish-session">Finish and log</button>`;$('#finish-session').onclick=()=>{modal.close();if(!state.completed.includes('workout-session')){state.completed.push('workout-session');if(state.phase==='foundation')state.foundationSessions=Math.min(2,state.foundationSessions+1)}state.streak=Math.max(1,state.streak);save();render();toast(state.foundationSessions===2?'Two foundation sessions logged. You can now regenerate your strength block.':'Session logged. Recover before the next full-body session.')}};
$('#add-exercise').onclick=openExercisePicker;
$('#editable-workout-list').onclick=e=>{const b=e.target.closest('[data-remove-exercise]');if(!b)return;state.customExercises.splice(Number(b.dataset.removeExercise),1);save();render();toast('Exercise removed from your session.')};
$('#regenerate-plan').onclick=()=>{if(state.phase==='foundation'&&state.foundationSessions<2)return toast(`Log ${2-state.foundationSessions} more foundation session before starting strength.`);state.phase='strength';state.nextSessions=upcoming();save();render();toast('Strength block regenerated from your selected exercises.')};
$('#log-weight').onclick=()=>setView('progress');$('#save-weight').onclick=()=>{state.weight=$('#weight-input').value;save();toast(`Weigh-in saved: ${state.weight} kg`)};
$('#check-in').onclick=()=>{const m=$('#modal');m.showModal();$('#modal-content').innerHTML='<p class="eyebrow lime">DAILY CHECK-IN</p><h2>Keep this honest.</h2><div class="modal-list"><button data-check="Digestion was fine">Digestion was fine</button><button data-check="Low energy today">Low energy today</button><button data-check="Sleep needs work">Sleep needs work</button></div>';$$('[data-check]',m).forEach(b=>b.onclick=()=>{m.close();toast(b.dataset.check+' — noted.')})};$('.close').onclick=()=>$('#modal').close();
const manualMeals=[{name:'Paneer paratha',type:'Breakfast',protein:22,calories:570},{name:'Poha with cashews',type:'Breakfast',protein:10,calories:390},{name:'Roti, paneer & vegetables',type:'Lunch',protein:27,calories:650},{name:'Chicken, roti & vegetables',type:'Dinner',protein:43,calories:700},{name:'Dates + almonds/cashews',type:'Snack',protein:6,calories:260},{name:'Bread + dates pre-workout',type:'Snack',protein:7,calories:280}];
const picker=$('#meal-picker');manualMeals.forEach((m,i)=>{const b=document.createElement('button');b.className='meal-option'+(!i?' active':'');b.dataset.meal=i;b.innerHTML=`<strong>${m.name}</strong><small>${m.type} · ${m.protein}g protein · ${m.calories} kcal</small>`;picker.appendChild(b)});picker.onclick=e=>{const b=e.target.closest('.meal-option');if(b){$$('.meal-option').forEach(x=>x.classList.remove('active'));b.classList.add('active')}};
$('#log-meal').onclick=()=>{const x=manualMeals[Number($('.meal-option.active').dataset.meal)],portion=$('#portion').value,ratio={Light:.75,Regular:1,Large:1.25}[portion],key=`manual-${Date.now()}`,log={...x,portion,key,protein:Math.round(x.protein*ratio),calories:Math.round(x.calories*ratio)};state.protein+=log.protein;state.calories+=log.calories;state.logs.unshift(log);state.streak=Math.max(1,state.streak);save();render();toast(`${log.name} added to today`)};
$('#warmup').onclick=()=>toast('Warm-up timer is ready when you need it.');
render();
