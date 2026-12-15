const $ = (s, p = document) => p.querySelector(s);
const $$ = (s, p = document) => [...p.querySelectorAll(s)];
const state = JSON.parse(localStorage.getItem('forge-state') || '{"protein":0,"calories":0,"water":0,"logs":[],"streak":0,"weight":"62.0"}');
const meals = [
  {name:'Egg + bread omelette', type:'Breakfast', protein:26, calories:440},
  {name:'Poha with cashews', type:'Breakfast', protein:10, calories:390},
  {name:'Paratha + paneer', type:'Breakfast', protein:23, calories:610},
  {name:'Rice, dal & sabzi', type:'Lunch', protein:18, calories:590},
  {name:'Roti, paneer & veg', type:'Dinner', protein:28, calories:650},
  {name:'Chicken + roti + veg', type:'Dinner', protein:42, calories:620},
  {name:'Dates + almonds', type:'Snack', protein:5, calories:230},
  {name:'Protein bar', type:'Snack', protein:18, calories:220}
];
const split = [
  ['MON','Upper strength','Incline DB press · Pulldown · Cable row · Shoulder press'],
  ['TUE','Lower strength','Leg press · RDL light · Split squat · Calves'],
  ['WED','Pull + arms','Pulldown · Chest-supported row · Curls · Rear delts'],
  ['THU','Push + core','Machine press · Incline press · Lateral raise · Core'],
  ['FRI','Lower + upper','Goblet squat · Ham curl · Row · Chest press'],
  ['SAT','Engine + mobility','Easy run · mobility · strides. Stay fresh for cricket.']
];
function save(){localStorage.setItem('forge-state',JSON.stringify(state));}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)}
function render(){
  $('#protein-value').textContent=state.protein; $('#protein-sub').textContent=state.protein;
  $('#calorie-value').textContent=state.calories.toLocaleString(); $('#calorie-sub').textContent=state.calories.toLocaleString();
  $('#water-value').textContent=state.water;
  $('.protein').style.setProperty('--pct', `${Math.min(100,state.protein/130*100)}%`);
  $('.calories').style.setProperty('--pct', `${Math.min(100,state.calories/2600*100)}%`);
  $('.water').style.setProperty('--pct', `${Math.min(100,state.water/8*100)}%`);
  $('#weight-input').value=state.weight||'62.0'; $('#streak').textContent=`${state.streak||0} days`;
  const log=$('#food-log'); log.innerHTML=state.logs.length?state.logs.map(x=>`<div class="log-entry"><span>${x.name}<small> · ${x.portion}</small></span><b>${x.calories} kcal</b></div>`).join(''):'<p class="muted">Nothing logged yet.</p>';
}
function setView(id){$$('.view').forEach(v=>v.classList.toggle('active',v.id===id));$$('[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===id));window.scrollTo({top:0,behavior:'smooth'});}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>setView(b.dataset.view)));
$('.mobile-menu').addEventListener('click',()=>toast('Use the bottom navigation on mobile.'));
$$('.time-item').forEach(item=>item.addEventListener('click',()=>{item.classList.toggle('done');if(item.classList.contains('done')){state.streak=Math.max(1,state.streak||0);save();render();toast(`${item.querySelector('strong').textContent} complete`);}}));
$$('[data-water]').forEach(b=>b.addEventListener('click',()=>{state.water=Math.min(8,state.water+Number(b.dataset.water));state.streak=Math.max(1,state.streak||0);save();render();toast('Hydration logged');}));
$$('.moods button').forEach(b=>b.addEventListener('click',()=>{$$('.moods button').forEach(x=>x.classList.remove('active'));b.classList.add('active');toast(`Feeling ${b.dataset.mood.toLowerCase()} — logged.`)}));
$('#start-workout').addEventListener('click',()=>{const modal=$('#modal');$('#modal-content').innerHTML='<p class="eyebrow lime">UPPER STRENGTH</p><h2>Session started.</h2><p class="muted">Work with controlled reps. Stop most compound sets with 1–2 good reps left. Log the weights after each exercise.</p><button class="primary full" id="finish-session">Finish and log</button>';modal.showModal();$('#finish-session').onclick=()=>{modal.close();state.streak=Math.max(1,state.streak||0);save();render();toast('Session logged. Eat dinner and recover.')}});
$('#log-weight').addEventListener('click',()=>setView('progress'));
$('#save-weight').addEventListener('click',()=>{state.weight=$('#weight-input').value;save();toast(`Weigh-in saved: ${state.weight} kg`)});
$('#check-in').addEventListener('click',()=>{const modal=$('#modal');$('#modal-content').innerHTML='<p class="eyebrow lime">DAILY CHECK-IN</p><h2>Keep this honest.</h2><div class="modal-list"><button data-check="Digestion was fine">Digestion was fine</button><button data-check="Low energy today">Low energy today</button><button data-check="Sleep needs work">Sleep needs work</button></div>';modal.showModal();$$('[data-check]',modal).forEach(b=>b.onclick=()=>{modal.close();toast(b.dataset.check+' — noted.')})});
$('.close').addEventListener('click',()=>$('#modal').close());
const picker=$('#meal-picker'); meals.forEach((m,i)=>{const b=document.createElement('button');b.className='meal-option'+(!i?' active':'');b.dataset.meal=i;b.innerHTML=`<strong>${m.name}</strong><small>${m.type} · ${m.protein}g protein · ${m.calories} kcal</small>`;picker.appendChild(b)});
picker.addEventListener('click',e=>{const b=e.target.closest('.meal-option');if(!b)return;$$('.meal-option').forEach(x=>x.classList.remove('active'));b.classList.add('active')});
$('#log-meal').addEventListener('click',()=>{const chosen=meals[Number($('.meal-option.active').dataset.meal)],portion=$('#portion').value,ratio={Light:.75,Regular:1,Large:1.25}[portion];const log={...chosen,portion,protein:Math.round(chosen.protein*ratio),calories:Math.round(chosen.calories*ratio)};state.protein+=log.protein;state.calories+=log.calories;state.logs.unshift(log);state.streak=Math.max(1,state.streak||0);save();render();toast(`${log.name} added to today`)});
$('#warmup').addEventListener('click',()=>{let seconds=300;const modal=$('#modal');$('#modal-content').innerHTML='<p class="eyebrow lime">BOWLING WARM-UP</p><h2 id="timer">05:00</h2><p class="muted">Easy movement first. Build gradually; no max-effort first ball.</p>';modal.showModal();const timer=setInterval(()=>{seconds--;const m=String(Math.floor(seconds/60)).padStart(2,'0'),s=String(seconds%60).padStart(2,'0');$('#timer').textContent=`${m}:${s}`;if(seconds<=0){clearInterval(timer);toast('Warm-up complete. Start easy.')}},1000);});
$('#split-grid').innerHTML=split.map((d,i)=>`<article class="card day-card ${i===0?'featured':''}"><p class="day">${d[0]}</p><h2>${d[1]}</h2><ul>${d[2].split(' · ').map(x=>`<li>${x}</li>`).join('')}</ul><button class="${i===0?'primary':'secondary'}">${i===0?'Today’s session':'View session'}</button></article>`).join('');
const date=new Date();$('#date-label').textContent=date.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'}).toUpperCase();render();
