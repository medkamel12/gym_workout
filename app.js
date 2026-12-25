// Exercise rows: name, working sets, reps, target, coaching note, RIR
const PROGRAM='v-taper-26';
const P={
0:{n:'Recovery',off:1,focus:'Full recovery day. Gym closed.'},
3:{n:'Recovery',off:1,focus:'Full recovery day. Optional walking and light mobility.'},
2:{n:'Push',focus:'Upper chest, pressing strength and shoulder width.',minutes:'65–75',ex:[
  ["Incline Dumbbell Press", 3, "6–10", "Upper chest", "Use a 20–30° bench incline.", "1–3"],
  ["Barbell Bench Press", 3, "6–10", "Chest", "", "1–3"],
  ["Cable Chest Fly", 2, "10–15", "Chest isolation", "", "0–2"],
  ["Single-Arm Cable Lateral Raise", 4, "12–20", "Lateral deltoids", "", "0–2"],
  ["Overhead Triceps Extension (Panatta Pulley)", 3, "8–12", "Triceps, long-head emphasis", "", "0–2"],
  ["Straight-Bar Triceps Pushdown", 2, "10–15", "Triceps", "", "0–2"],
]},
1:{n:'Pull + Deadlift',focus:'Back width, thickness, posterior chain and biceps.',minutes:'75–90',ex:[
  ["Conventional Deadlift", 2, "3–5", "Posterior chain, spinal erectors and traps", "Maintain 2–3 RIR. Avoid failure.", "2–3"],
  ["Lat Pulldown 2.0", 3, "6–10", "Lats", "", "1–3"],
  ["Narrow-Grip Seated Cable Row", 3, "8–12", "Lats and middle back", "Keep elbows tucked and pull toward the waist.", "1–3"],
  ["Bench-Supported Dumbbell Row", 2, "8–12", "Back thickness", "Support the torso and avoid excessive rotation.", "1–3"],
  ["Cable Rear-Delt Fly", 3, "12–20", "Rear deltoids", "", "0–2"],
  ["Bayesian Cable Curl", 3, "8–12", "Biceps in a lengthened position", "", "0–2"],
  ["Dumbbell Hammer Curl", 2, "8–12", "Brachialis and brachioradialis", "", "0–2"],
]},
5:{n:'Chest + Back',focus:'Hypertrophy, upper chest, back width and thickness.',minutes:'65–80',ex:[
  ["Incline Dumbbell Press", 3, "8–12", "Upper chest", "Use a 20–30° bench incline.", "1–3"],
  ["Assisted Pull-Ups", 3, "6–10", "Lats and vertical pulling strength", "Progress by reducing assistance.", "1–3"],
  ["Machine Low Chest Press", 2, "8–12", "Lower chest emphasis", "", "1–3"],
  ["Wide-Grip Chest-Supported Row", 3, "8–12", "Upper back, rhomboids and middle traps", "Keep elbows approximately 60–75° from the torso. Alternative: Wide-grip seated cable row.", "1–3"],
  ["Single-Arm Seated Cable Lat Pulldown", 2, "10–15/side", "Lats", "Sit on a bench facing the high pulley. Reach overhead, then pull your elbow toward your hip without twisting.", "1–2"],
  ["Straight-Arm Cable Pullover", 2, "12–15", "Lat isolation", "", "0–2"],
]},
4:{n:'Legs + Abs',focus:'Lower-body strength, hypertrophy and core.',minutes:'75–90',ex:[
  ["Barbell Back Squat", 4, "6–10", "Quadriceps and glutes", "", "2–3"],
  ["Seated Leg Curl", 4, "8–12", "Hamstrings", "", "0–2"],
  ["Leg Extension", 3, "10–15", "Quadriceps", "", "0–2"],
  ["Standing Calf Raise", 4, "10–15", "Calves", "", "0–2"],
  ["Cable Crunch", 3, "10–15", "Rectus abdominis", "", "0–2"],
  ["45-Degree Hyperextension", 3, "12–15", "Glutes, hamstrings and spinal erectors", "Start with bodyweight, hinge at the hips, maintain a neutral spine and stop at torso alignment. Avoid excessive lumbar extension.", "1–3"],
]},
6:{n:'Shoulders + Arms',focus:'Shoulder width, roundness and arm development.',minutes:'65–75',ex:[
  ["Dumbbell Shoulder Press", 2, "6–10", "Anterior deltoids and triceps", "", "1–3"],
  ["Machine Lateral Raise", 4, "12–20", "Lateral deltoids", "", "0–2"],
  ["Reverse Pec Deck", 3, "12–20", "Rear deltoids", "", "0–2"],
  ["Machine Preacher Curl", 3, "8–12", "Biceps", "", "0–2"],
  ["Smith Machine JM Press", 2, "8–12", "Triceps", "", "≈2"],
  ["Incline Dumbbell Curl", 2, "10–15", "Biceps in a lengthened position", "", "0–2"],
  ["Skull Crushers", 2, "10–15", "Triceps", "Maintain controlled execution and approximately 2 RIR.", "≈2"],
]},
};
for(let i=1;i<=6;i++)P[i].c=i===6?['Easy ride','25–30 min',28]:['Easy ride','15–20 min',15];

const DAYS=[1,2,3,4,5,6,0];
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ---------- State ----------
let S={};try{S=JSON.parse(localStorage.getItem('gymlog_v1')||'{}')}catch(e){}
S.logs=S.logs||{};S.body=S.body||[];S.rest=S.rest||90;S.deload=!!S.deload;
const save=()=>{try{localStorage.setItem('gymlog_v1',JSON.stringify(S))}catch(e){alert('Could not save. Storage may be full or blocked.')}};
// Keep older workouts separate even when dates and exercise names overlap.
if(S.program!==PROGRAM){
  S.archive=S.logs;
  S.logs={};
  S.program=PROGRAM;
  save();
}
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const lg=k=>S.logs[k]||(S.logs[k]={sets:{},c:{}});
let cur=new Date(),tab='today';
const e1=s=>s.w>0&&s.r>0?s.w*(1+s.r/30):0;
const daysAgo=n=>{const d=new Date();d.setDate(d.getDate()-n);return ymd(d)};

function lastSets(name,k){
  const ks=Object.keys(S.logs).filter(x=>x<k && new Date(x+'T12:00:00').getDay()===new Date(k+'T12:00:00').getDay()).sort().reverse();
  for(const x of ks){const a=(S.logs[x].sets[name]||[]).filter(s=>s&&s.d&&s.r);if(a.length)return a}
  return [];
}

// ---------- Views ----------
const actions='<button class="primary" data-a="day">Export workout · JSON</button><div class="row"><button data-a="imp">Import log</button></div><small>Saved in this browser when available. Export after training to keep a separate copy.</small>';
function count(l,e){return Math.max(l.sets[e[0]]?.length||0,l.counts?.[e[0]]??(S.deload?Math.ceil(e[1]*.6):e[1]))}
function daily(k){return {program:PROGRAM,logs:{[k]:S.logs[k]||{sets:{},c:{}}},body:S.body.filter(b=>b.d===k)}}
function merge(d){
const valid=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&ymd(new Date(k+'T12:00:00'))===k;
if(!d.logs||typeof d.logs!=="object"||Array.isArray(d.logs)||!Object.keys(d.logs).length&&!d.body?.length)throw Error();
const current=d.program===PROGRAM;
const logs={...S.logs},archive={...S.archive},body=S.body.slice();
function importLogs(source,dest){
if(!source||typeof source!=='object'||Array.isArray(source))throw Error();
for(const [k,l] of Object.entries(source)){
if(!valid(k)||!l?.sets||typeof l.sets!=='object'||Array.isArray(l.sets)||!l.c||typeof l.c!=='object'||typeof(l.note??'')!=='string'||l.counts&&typeof l.counts!=='object')throw Error();
for(const n of [l.steps,l.kcal,l.prot,l.c.m])if(n!=null&&n!==''&&!Number.isFinite(n))throw Error();
for(const n of Object.values(l.counts||{}))if(!Number.isInteger(n)||n<1||n>50)throw Error();
for(const [name,a] of Object.entries(l.sets)){
if(!/^[a-zA-Z0-9 /().-]+$/.test(name)||name in Object.prototype||!Array.isArray(a)||a.length>50||a.some(s=>s&&(typeof s!=='object'||!Number.isFinite(s.w??0)||!Number.isFinite(s.r??0))))throw Error()}
if(!dest[k]||confirm('Replace the workout on '+k+'? Cancel keeps the existing workout.'))dest[k]=l}
}
importLogs(d.logs,current?logs:archive);
if(current&&d.archive)importLogs(d.archive,archive);
for(const b of d.body||[]){if(!valid(b.d)||!Number.isFinite(b.kg??0)||!Number.isFinite(b.waist??0))throw Error();let j=body.findIndex(x=>x.d===b.d);if(j<0)body.push(b);else if(confirm('Replace measurements for '+b.d+'?'))body[j]=b}
S.archive=archive;S.logs=logs;S.body=body;save()
}
function historyView(){
let out='<button data-a="imp">Import workout or backup</button><h3>Completed sets</h3>';
for(const len of [10,7,6]){
const groups=new Map();
for(const k of Object.keys(S.logs).sort().reverse()){
let day=new Date(k+'T12:00:00');day.setDate(day.getDate()-(day.getDay()+6)%7);
let id=len===10?k:len===7?ymd(day):k.slice(0,7);
let a=Object.values(S.logs[k].sets).flat().filter(s=>s?.d&&s.r>0);if(!a.length)continue;
let g=groups.get(id)||[0,0];g[0]+=a.length;g[1]+=a.reduce((v,s)=>v+s.r,0);groups.set(id,g)}
out+='<details class="card" '+(len===10?'open':'')+'><summary>'+(len===10?'Daily':len===7?'Week starting Monday':'Monthly')+'</summary><table>'+([...groups].map(([k,g])=>'<tr><td>'+(len===10?'<button data-a="open" data-date="'+k+'">'+k+'</button>':k)+'</td><td>'+g[0]+' sets</td><td>'+g[1]+' reps</td></tr>').join('')||'<tr><td>Tick sets to see totals.</td></tr>')+'</table></details>'}
const dates=Object.keys(S.archive||{}).sort().reverse();
if(dates.length){
  out+='<details class="card"><summary>Previous program · '+dates.length+' days</summary>';
  for(const date of dates){
    const l=S.archive[date];
    out+='<details><summary>'+date+'</summary>';
    for(const [name,sets] of Object.entries(l.sets)){
      out+='<p>'+name.replaceAll('<','&lt;')+' · '+sets.filter(Boolean).map(s=>(s.w??'–')+'×'+(s.r??'–')+(s.d?' ✓':'')).join(' · ')+'</p>';
    }
    out+='<small>'+[l.steps&&l.steps+' steps',l.kcal&&l.kcal+' kcal',l.prot&&l.prot+' g protein',l.c?.d&&'Ride',l.abs&&'Abs',l.note].filter(Boolean).join(' · ').replaceAll('<','&lt;')+'</small></details>';
  }
  out+='</details>';
}
return out}

function progress(p,l){
  const total=p.ex.reduce((sum,e)=>sum+count(l,e),0);
  const done=p.ex.reduce((sum,[name])=>sum+(l.sets[name]||[]).filter(s=>s?.d).length,0);
  return done+' of '+total+' sets done · '+(total-done)+' remaining · '+Math.round(done*100/total)+'%';
}
function coaching(e){
  return e[3]+' · '+e[5]+' RIR'+(e[4]?'<br>'+e[4]:'');
}
const assisted=name=>name==='Assisted Pull-Ups';
function performance(name,s){
  const load=assisted(name)?s.w+' kg assist':s.w===0?'BW':s.w;
  return load+' × '+s.r;
}
function beats(name,s,b){
  if(!b)return true;
  if(assisted(name))return s.w===b.w?s.r>b.r:s.w<b.w;
  return e1(s)===e1(b)?s.r>b.r:e1(s)>e1(b);
}
function viewToday(){
  const k=ymd(cur),p=P[cur.getDay()],L=S.logs[k]||{sets:{},c:{}};
  let o=`<div class="dn"><button data-a="prev">‹</button><div><b>${cur.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'})}</b><small>${p.n}${S.deload&&!p.off?' · deload week':''}</small></div><button data-a="next">›</button></div>`;
  if(k!==ymd(new Date()))o+=`<button class="ghost" data-a="now">Jump to today</button>`;
  if(p.off){o+=`<div class="card center"><h2>Rest day</h2><p class="mu">${p.focus}</p></div>`;return o+extras(L)+actions}
  o+=`<div class="chips"><small>Rest</small>${[60,90,120,180].map(s=>`<button data-a="rest" data-s="${s}" class="${S.rest===s?'on':''}">${s}s</button>`).join('')}</div>`;
  o+='<small>'+p.focus+' '+p.minutes+' min</small><div class="last" id="progress">'+progress(p,L)+'</div>';
  p.ex.forEach((e,ei)=>{
    const n=count(L,e),last=lastSets(e[0],k),sv=L.sets[e[0]]||[];
    o+=`<div class="card"><div class="eh"><b>${e[0]}</b><span>${n} × ${e[2]}</span></div><small>${coaching(e)}</small><div class="last">${last.length?'Last on this weekday: '+last.map(s=>performance(e[0],s)).join(' · '):'First session on this weekday'}</div>`;
    if(last.length && !S.deload){
      const top=Number(e[2].split('/')[0].split(/[^0-9]+/).pop());
      const ready=last.length>=e[1] && last.every(set=>set.r>=top);
      o+='<small>'+(ready?'If technique and RIR were on target, '+(assisted(e[0])?'reduce assistance':'increase weight')+' by the smallest increment.':'Keep the load manageable. Aim for one more total rep within the range when comfortable.')+'</small>';
    }
    o+=`<small class="sr"><span>#</span><span>${assisted(e[0])?'Assist kg':'kg'}</span><span>Reps</span><span>Done</span></small>`;for(let i=0;i<n;i++){
      const s=sv[i]||{};
      o+=`<div class="sr" data-e="${ei}" data-i="${i}"><span>${i+1}</span><input inputmode="decimal" data-f="w" placeholder="kg" value="${s.w??''}"><input inputmode="numeric" data-f="r" placeholder="reps" value="${s.r??''}"><button class="ck${s.d?' on':''}" data-a="ck" aria-label="Set done">✓</button></div>`;
    }
    o+=`<button class="ghost sm" data-a="fill" data-e="${ei}">Copy previous sets</button><div class="row"><button data-a="minus" data-e="${ei}">− Set</button><button data-a="plus" data-e="${ei}">+ Set</button></div></div>`;
  });
  const c=L.c||{},cm=S.deload?10:p.c[2];
  o+=`<div class="card"><div class="eh"><b>${S.deload?'Easy ride (deload)':p.c[0]}</b><span>${S.deload?'10 min':p.c[1]}</span></div><small>Optional after lifting. ${p.c[3]?'Only hard cardio of the week.':'Conversational pace.'}</small>
  <div class="row" style="margin-top:8px"><input inputmode="numeric" data-k="cm" placeholder="min (${cm})" value="${c.m??''}"><button data-a="${p.c[3]&&!S.deload?'iv':'ct'}" data-m="${cm}">Start timer</button><button class="ck${c.d?' on':''}" data-a="cd" style="flex:0 0 52px">✓</button></div></div>`;
  return o+extras(L)+actions;
}
function extras(L){
  return `<div class="card"><b>Daily</b><div class="row" style="margin-top:8px"><input inputmode="numeric" data-k="steps" placeholder="Steps" value="${L.steps??''}"><input inputmode="numeric" data-k="kcal" placeholder="kcal" value="${L.kcal??''}"><input inputmode="numeric" data-k="prot" placeholder="Protein g" value="${L.prot??''}"></div>
  <textarea data-k="note" placeholder="Notes: energy, sleep, lower back…" style="margin-top:8px">${(L.note||'').replace(/</g,'&lt;')}</textarea></div>`;
}

function viewProg(){
  let o='<h2>Progress</h2>'+historyView();
  // body
  const b=[...S.body].sort((x,y)=>x.d<y.d?-1:1),lw=b.filter(x=>x.waist).pop();
  o+=`<div class="card"><b>Body</b><div class="row" style="margin-top:8px"><input inputmode="decimal" id="bk" placeholder="kg"><input inputmode="decimal" id="bw" placeholder="waist cm"><button data-a="body" style="flex:0 0 80px">Save</button></div>`;
  if(lw){const ds=Math.floor((Date.now()-new Date(lw.d))/864e5);o+=`<small>Waist + photos every 2 weeks. Last waist entry: ${ds} days ago${ds>=14?' — due now':''}.</small>`}
  else o+=`<small>Log waist + photos every 2 weeks.</small>`;
  if(b.length>1){
    const r=b.filter(x=>x.d>=daysAgo(14));let rate='';
    if(r.length>1){const a=r[0],z=r[r.length-1],span=(new Date(z.d)-new Date(a.d))/864e5;if(span>=5){const v=(z.kg-a.kg)/span*7;rate=`<p style="margin:8px 0 0">Rate: <b>${v>0?'+':''}${v.toFixed(2)} kg/week</b></p>`}}
    const pts=b.slice(-30),mn=Math.min(...pts.map(x=>x.kg))-.5,mx=Math.max(...pts.map(x=>x.kg))+.5;
    const xy=pts.map((x,i)=>`${(i/(pts.length-1)*296+12).toFixed(1)},${(100-(x.kg-mn)/(mx-mn)*88).toFixed(1)}`).join(' ');
    o+=`${rate}<svg viewBox="0 0 320 110" style="width:100%;margin-top:8px"><polyline points="${xy}" fill="none" stroke="#6cc4e8" stroke-width="2.5" stroke-linejoin="round"/><text x="12" y="10" fill="#97a3b0" font-size="10">${mx.toFixed(1)}</text><text x="12" y="108" fill="#97a3b0" font-size="10">${mn.toFixed(1)}</text></svg>`;
  }
  if(b.length){o+=`<table style="margin-top:8px"><tr><th>Date</th><th>kg</th><th>Waist</th></tr>${b.slice(-6).reverse().map(x=>`<tr><td>${x.d}</td><td>${x.kg||'–'}</td><td>${x.waist||'–'}</td></tr>`).join('')}</table>`}
  o+='</div>';
  // lifts
  const best={};
  Object.keys(S.logs).sort().forEach(k=>{const l=S.logs[k];Object.keys(l.sets).forEach(n=>{(l.sets[n]||[]).forEach(s=>{if(s?.d&&s.r>0&&s.w>=0&&s.w!=null){const q=best[n]||(best[n]={b:null,last:null,ld:''});if(beats(n,s,q.b))q.b=s;if(q.ld!==k){q.ld=k;q.last=s}else if(beats(n,s,q.last))q.last=s}})})});
  const ns=Object.keys(best);
  o+=`<h3>Lifts</h3>`+(ns.length?`<div class="card"><table><tr><th>Exercise</th><th>Best set</th><th>Latest top</th></tr>${ns.map(n=>`<tr><td>${n}</td><td>${performance(n,best[n].b)}</td><td>${performance(n,best[n].last)}</td></tr>`).join('')}</table></div>`:`<div class="card"><p class="mu">Tick off sets in Workout and your best sets show up here.</p></div>`);
  // history
  const hk=Object.keys(S.logs).sort().reverse().slice(0,10);
  o+=`<h3>Recent sessions</h3><div class="card">`+(hk.length?`<table>${hk.map(k=>{const l=S.logs[k],d=new Date(k+'T12:00:00'),sets=Object.values(l.sets).flat().filter(s=>s&&s.d).length;return `<tr><td>${DN[d.getDay()]} ${k.slice(5)}</td><td>${sets} sets${l.c&&l.c.d?' · ride '+(l.c.m||'✓'):''}${l.abs?' · abs':''}</td><td>${l.steps?l.steps+' st':''}</td></tr>`}).join('')}</table>`:`<p class="mu">No sessions yet.</p>`)+`</div>`;
  return o;
}

function viewPlan(){
  let o=`<h2>Weekly plan</h2><small>V-Taper — Strength & Hypertrophy · 6 months (26 weeks) · 5 days/week</small>
  <p>Build muscle naturally, increase strength and develop a V-taper with an upper-body focus.</p>`;
  DAYS.forEach(d=>{
    const p=P[d];
    o+='<div class="card"><div class="eh"><b>'+DN[d]+' · '+p.n+'</b></div><small>'+p.focus+'</small>';
    if(!p.off){
      o+='<div class="last">'+p.minutes+' min · '+p.ex.reduce((sum,e)=>sum+e[1],0)+' working sets</div>';
      for(const e of p.ex)o+='<p>'+e[0]+' · '+e[1]+' × '+e[2]+'<br><small>'+coaching(e)+'</small></p>';
    }
    o+='</div>';
  });
  o+=`<button class="card tog${S.deload?' on':''}" data-a="deload"><span><b>Deload week</b><br><small>Optional · lifting sets −40%, cycling 10 min easy</small></span><i>${S.deload?'On':'Off'}</i></button>
  <h3>How to progress</h3><div class="card">Count only working sets. Exclude warm-ups. Add reps within the range first. Once every set reaches the top with good technique and the intended reps in reserve (RIR), increase weight by the smallest available increment. For assisted pull-ups, reduce assistance instead.<p>Use 1–3 RIR on heavy compounds, 2–3 on deadlifts and squats, 0–2 on isolation work and about 2 on Saturday triceps work. Take a lighter week if recovery falls behind.</p>Enter 0 kg for bodyweight, dumbbell weight per hand, or the machine stack setting consistently.</div>
  <h3>Home meals</h3><div class="card"><b>Keep it simple</b><p>Include protein at each meal. A rough daily target for healthy adults lifting weights is 1.6 g per kg of body weight. Food entries are optional.</p>Try eggs and yogurt at breakfast, couscous with chicken and vegetables at lunch, and lentils or chickpeas with sardines at dinner. Rotate fruit, vegetables and legumes through the week.</div>
  <h3>Backup</h3><div class="card"><small>Data lives only in this browser. Export a copy now and then.</small><div class="row" style="margin-top:8px"><button data-a="exp">Export JSON</button><button data-a="imp">Import JSON</button></div>
  <button class="ghost" data-a="wipe" style="color:var(--wr)">Erase all data</button></div>`;
  return o;
}
function render(){const y=window.scrollY;$('#v').innerHTML='<header>GYM WORKOUT MANAGEMENT · V2</header>'+{today:viewToday,prog:viewProg,plan:viewPlan}[tab]();window.scrollTo(0,y)}

// ---------- Timer ----------
let T=null,tm=null,ac=null;
function beep(n){try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();for(let i=0;i<(n||1);i++){const o=ac.createOscillator(),g=ac.createGain();o.connect(g);g.connect(ac.destination);o.frequency.value=880;g.gain.value=.25;const t=ac.currentTime+i*.3;o.start(t);o.stop(t+.18)}}catch(e){}
  try{navigator.vibrate&&navigator.vibrate(n>1?[200,100,200,100,200]:200)}catch(e){}}
function startT(ph){stopT();try{ac=ac||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}T={ph,i:0,end:Date.now()+ph[0].s*1000};tm=setInterval(tick,250);tick()}
function tick(){if(!T)return;let l=Math.ceil((T.end-Date.now())/1000);
  if(l<=0){T.i++;if(T.i>=T.ph.length){stopT();beep(3);return}beep(1);T.end=Date.now()+T.ph[T.i].s*1000;l=T.ph[T.i].s}
  $('#tb').hidden=false;$('#tl').textContent=T.ph[T.i].l+(T.ph.length>1?' ('+Math.ceil((T.i+1)/2)+'/'+T.ph.length/2+')':'');$('#tt').textContent=Math.floor(l/60)+':'+pad(l%60)}
function stopT(){clearInterval(tm);T=null;$('#tb').hidden=true}
let wl=null;async function keepAwake(){try{if(navigator.wakeLock&&!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>wl=null)}}catch(e){}}

// ---------- Events ----------
document.addEventListener('click',async ev=>{
  const nb=ev.target.closest('nav button');
  if(nb){tab=nb.dataset.t;document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b===nb));render();window.scrollTo(0,0);return}
  const t=ev.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;keepAwake();
  const k=ymd(cur),p=P[cur.getDay()];
  if(a==='open'){cur=new Date(t.dataset.date+'T12:00:00');document.querySelector('[data-t=today]').click();return}

  if(a==='plus'||a==='minus'){
    let e=p.ex[+t.dataset.e],l=lg(k),n=count(l,e),arr=l.sets[e[0]]||[];
    if(a==='minus'){if(n<=1||arr[n-1]&&!confirm('Remove the last set?'))return;arr.splice(n-1);n--}else n=Math.min(50,n+1);
    (l.counts??={})[e[0]]=n;save();render();return}
  if(a==='prev'||a==='next'){cur.setDate(cur.getDate()+(a==='next'?1:-1));render()}
  else if(a==='now'){cur=new Date();render()}
  else if(a==='rest'){S.rest=+t.dataset.s;save();render()}
  else if(a==='ck'){
    const row=t.closest('.sr'),ei=+row.dataset.e,i=+row.dataset.i,name=p.ex[ei][0];
    const w=row.querySelector('[data-f=w]'),r=row.querySelector('[data-f=r]');
    if(!t.classList.contains('on')&&(!/^\d+$/.test(r.value)||+r.value<=0||!w.value.trim()||!Number.isFinite(Number(w.value.replace(',','.')))||Number(w.value.replace(',','.'))<0))return alert('Enter kg and actual reps first. Use 0 kg for bodyweight.');
    const arr=lg(k).sets[name]=lg(k).sets[name]||[];const s=arr[i]=arr[i]||{};
    s.w=parseFloat(w.value.replace(',','.'))||0;s.r=parseInt(r.value)||0;s.d=!s.d;save();
    $('#progress').textContent=progress(p,lg(k));
    t.classList.toggle('on',s.d);if(s.d)startT([{l:'Rest',s:S.rest}]);else stopT()}
  else if(a==='fill'){
    const name=p.ex[+t.dataset.e][0],last=lastSets(name,k),arr=lg(k).sets[name]=lg(k).sets[name]||[];
    const n=count(lg(k),p.ex[+t.dataset.e]);
    for(let i=0;i<n;i++){const l=last[i]||last[last.length-1];if(l&&!(arr[i]&&(arr[i].w||arr[i].r)))arr[i]={w:l.w,r:l.r,d:arr[i]&&arr[i].d}}
    save();render()}
  else if(a==='cd'){const c=lg(k).c;c.d=!c.d;if(c.d&&!c.m)c.m=S.deload?10:p.c[2];save();render()}
  else if(a==='ct'){const m=parseInt(lg(k).c.m)||+t.dataset.m;startT([{l:'Ride',s:m*60}])}
  else if(a==='iv'){const ph=[{l:'Warm-up',s:120}];for(let i=0;i<8;i++){ph.push({l:'HARD',s:30},{l:'Easy',s:90})}startT(ph.slice(1));}
  else if(a==='tstop')stopT();
  else if(a==='tskip'&&T){T.end=Date.now();tick()}
  else if(a==='body'){const kg=parseFloat($('#bk').value),wa=parseFloat($('#bw').value);if(!kg&&!wa)return alert('Enter weight or waist first.');
    const d=ymd(new Date()),ex=S.body.find(x=>x.d===d);if(ex){if(kg)ex.kg=kg;if(wa)ex.waist=wa}else S.body.push({d,kg:kg||0,waist:wa||0});
    S.body=S.body.map(x=>x);save();render()}
  else if(a==='deload'){S.deload=!S.deload;save();render()}
  else if(a==='exp'||a==='day'){const bl=new Blob([JSON.stringify(a==="day"?daily(k):S)],{type:'application/json'}),u=URL.createObjectURL(bl),l=document.createElement('a');l.href=u;l.download=(a==='day'?'workout-'+k:'gym-backup-'+ymd(new Date()))+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
  else if(a==='imp')$('#fi').click();
  else if(a==='wipe'){if(confirm('Erase all workouts and body data? This cannot be undone.')){S={program:PROGRAM,logs:{},body:[],rest:90,deload:false};save();render()}}
});
document.addEventListener('change',ev=>{
  const i=ev.target;
  if(i.id==='fi'){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);merge(d);render();alert('Import complete. See Progress for your history.')}catch(e){alert('That file is not a Gym Log backup.')}};r.readAsText(f);i.value="";return}
  const k=ymd(cur),p=P[cur.getDay()];
  if(i.dataset.f){const row=i.closest('.sr'),name=p.ex[+row.dataset.e][0],arr=lg(k).sets[name]=lg(k).sets[name]||[],s=arr[+row.dataset.i]=arr[+row.dataset.i]||{};
    const v=Number(i.value.replace(',','.'));s[i.dataset.f]=Number.isFinite(v)&&v>=0&&(i.dataset.f==='w'||Number.isInteger(v))&&i.value.trim()?v:null;if(s.d&&(s.w==null||!s.r)){s.d=false;row.querySelector('button').classList.remove('on');$('#progress').textContent=progress(p,lg(k))}save()}
  else if(i.dataset.k){const L=lg(k),f=i.dataset.k;if(f==='cm')L.c.m=parseInt(i.value)||'';else if(f==='note')L.note=i.value;else L[f]=parseInt(i.value)||'';save()}
});
render();
