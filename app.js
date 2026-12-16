
// ---------- Plan (from the weekly program) ----------
// ex: [name, sets, reps]; c: [label, range text, default minutes]; a: abs description
const P={
0:{n:'Off',off:1},
1:{n:'Upper A · strength',ex:[['Bench press',3,'4–6'],['Lat pulldown',3,'6–8'],['Seated overhead press (back support)',3,'6–8'],['Cable lateral raise',2,'12-20'],['Reverse pec deck',2,'12–15'],['Rope pushdown',2,'10–15'],['Cable curl',2,'10–15']]},
2:{n:'Lower A · strength',ex:[['Barbell back squat',3,'5-7'],['Seated leg curl',3,'8–10'],['Leg extension',2,'10–15'],['Seated calf raise',3,'10–15']]},
3:{n:'Upper B · hypertrophy',ex:[['Incline DB press',3,'8–12'],['Chest-supported machine row',3,'8–12'],['Cable lateral raise',3,'12–20'],['Reverse pec deck',2,'12–20'],['Overhead cable triceps extension',2,'10–15'],['DB hammer curl',2,'10–15']]},
4:{n:'Lower B · posterior chain',ex:[['Bulgarian split squat',3,'8–12/leg'],['Lying leg curl',3,'10–15'],['Cable glute kickback',2,'12–15/leg'],['Seated calf raise',3,'12–15']]},
5:{n:'Upper C · mixed',ex:[['Bench press',3,'6–8'],['Chest-supported machine row',3,'6–10'],['Lat pulldown',3,'10–12'],['Pec deck',2,'10–15'],['Cable lateral raise',3,'12–20'],['Preacher curl',2,'10–12'],['Rope pushdown',2,'10–15']]},
6:{n:'Lower C · moderate',ex:[['Barbell back squat',2,'8-10'],['Seated leg curl',3,'10–15'],['Leg extension',2,'12–15'],['Hip abduction machine',2,'12–20'],['Seated calf raise',3,'12–20']]}
};
for(let i=1;i<=6;i++)P[i].c=i===6?['Easy ride','25–30 min',28]:['Easy ride','15–20 min',15];
P[1].a=P[5].a='Dead bug 2 x 6-10/side + side plank 2 x 15-30 s/side if comfortable';

const DAYS=[1,2,3,4,5,6,0];
const DN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

// ---------- State ----------
let S={};try{S=JSON.parse(localStorage.getItem('gymlog_v1')||'{}')}catch(e){}
S.logs=S.logs||{};S.body=S.body||[];S.rest=S.rest||90;S.deload=!!S.deload;
const save=()=>{try{localStorage.setItem('gymlog_v1',JSON.stringify(S))}catch(e){alert('Could not save. Storage may be full or blocked.')}};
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
function daily(k){return {logs:{[k]:S.logs[k]||{sets:{},c:{}}},body:S.body.filter(b=>b.d===k)}}
function merge(d){
const valid=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&ymd(new Date(k+'T12:00:00'))===k;
if(!d.logs||typeof d.logs!=="object"||Array.isArray(d.logs)||!Object.keys(d.logs).length&&!d.body?.length)throw Error();
const logs={...S.logs},body=S.body.slice();
for(const [k,l] of Object.entries(d.logs)){
if(!valid(k)||!l?.sets||typeof l.sets!=='object'||Array.isArray(l.sets)||!l.c||typeof l.c!=='object'||typeof(l.note??'')!=='string'||l.counts&&typeof l.counts!=='object')throw Error();
for(const n of [l.steps,l.kcal,l.prot,l.c.m])if(n!=null&&n!==''&&!Number.isFinite(n))throw Error();
for(const n of Object.values(l.counts||{}))if(!Number.isInteger(n)||n<1||n>50)throw Error();
for(const [name,a] of Object.entries(l.sets)){
if(!/^[a-zA-Z0-9 /().-]+$/.test(name)||name in Object.prototype||!Array.isArray(a)||a.length>50||a.some(s=>s&&(typeof s!=='object'||!Number.isFinite(s.w??0)||!Number.isFinite(s.r??0))))throw Error()}
if(!logs[k]||confirm('Replace the workout on '+k+'? Cancel keeps the existing workout.'))logs[k]=l}
for(const b of d.body||[]){if(!valid(b.d)||!Number.isFinite(b.kg??0)||!Number.isFinite(b.waist??0))throw Error();let j=body.findIndex(x=>x.d===b.d);if(j<0)body.push(b);else if(confirm('Replace measurements for '+b.d+'?'))body[j]=b}
S.logs=logs;S.body=body;save()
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
return out}
function viewToday(){
  const k=ymd(cur),p=P[cur.getDay()],L=S.logs[k]||{sets:{},c:{}};
  let o=`<div class="dn"><button data-a="prev">‹</button><div><b>${cur.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'short'})}</b><small>${p.n}${S.deload&&!p.off?' · deload week':''}</small></div><button data-a="next">›</button></div>`;
  if(k!==ymd(new Date()))o+=`<button class="ghost" data-a="now">Jump to today</button>`;
  if(p.off){o+=`<div class="card center"><h2>Rest day</h2><p class="mu">Sunday is fully off. Sleep, eat, walk.</p></div>`;return o+extras(L)+actions}
  o+=`<div class="chips"><small>Rest</small>${[60,90,120,180].map(s=>`<button data-a="rest" data-s="${s}" class="${S.rest===s?'on':''}">${s}s</button>`).join('')}</div>`;
  o+='<small>Keep 2 good reps in reserve. Rest 2-3 min for compound lifts and 1-2 min for isolation work. Skip painful movements.</small>';
  p.ex.forEach((e,ei)=>{
    const n=count(L,e),last=lastSets(e[0],k),sv=L.sets[e[0]]||[];
    o+=`<div class="card"><div class="eh"><b>${e[0]}</b><span>${n} × ${e[2]}</span></div><div class="last">${last.length?'Last on this weekday: '+last.map(s=>(s.w||'–')+'×'+(s.r||'–')).join(' · '):'First session on this weekday'}</div>`;
    if(last.length && !S.deload){
      const top=Number(e[2].split('/')[0].split(/[^0-9]+/).pop());
      const ready=last.length>=e[1] && last.every(set=>set.r>=top);
      o+='<small>'+(ready?'If form was solid and you had 2 reps left, try the smallest weight increase.':'Keep the load manageable. Aim for one more total rep within the range when comfortable.')+'</small>';
    }
    o+=`<small class="sr"><span>#</span><span>kg</span><span>Reps</span><span>Done</span></small>`;for(let i=0;i<n;i++){
      const s=sv[i]||{},l=last[i]||last[last.length-1]||{};
      o+=`<div class="sr" data-e="${ei}" data-i="${i}"><span>${i+1}</span><input inputmode="decimal" data-f="w" placeholder="${l.w||'kg'}" value="${s.w??''}"><input inputmode="numeric" data-f="r" placeholder="${l.r||parseInt(e[2])}" value="${s.r??''}"><button class="ck${s.d?' on':''}" data-a="ck" aria-label="Set done">✓</button></div>`;
    }
    o+=`<button class="ghost sm" data-a="fill" data-e="${ei}">Copy previous sets</button><div class="row"><button data-a="minus" data-e="${ei}">− Set</button><button data-a="plus" data-e="${ei}">+ Set</button></div></div>`;
  });
  const c=L.c||{},cm=S.deload?10:p.c[2];
  o+=`<div class="card"><div class="eh"><b>${S.deload?'Easy ride (deload)':p.c[0]}</b><span>${S.deload?'10 min':p.c[1]}</span></div><small>Optional after lifting. ${p.c[3]?'Only hard cardio of the week.':'Conversational pace.'}</small>
  <div class="row" style="margin-top:8px"><input inputmode="numeric" data-k="cm" placeholder="min (${cm})" value="${c.m??''}"><button data-a="${p.c[3]&&!S.deload?'iv':'ct'}" data-m="${cm}">Start timer</button><button class="ck${c.d?' on':''}" data-a="cd" style="flex:0 0 52px">✓</button></div></div>`;
  if(p.a)o+=`<button class="card tog${L.abs?' on':''}" data-a="abs"><span><b>Abs finisher</b><br><small>${p.a}</small></span><i>${L.abs?'Done':'Tap'}</i></button>`;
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
  Object.keys(S.logs).sort().forEach(k=>{const l=S.logs[k];Object.keys(l.sets).forEach(n=>{(l.sets[n]||[]).forEach(s=>{if(s&&s.d&&e1(s)){const q=best[n]||(best[n]={b:null,last:null,ld:''});if(!q.b||e1(s)>e1(q.b))q.b=s;if(q.ld!==k){q.ld=k;q.last=s}else if(e1(s)>=e1(q.last))q.last=s}})})});
  const ns=Object.keys(best);
  o+=`<h3>Lifts</h3>`+(ns.length?`<div class="card"><table><tr><th>Exercise</th><th>Best set</th><th>Latest top</th></tr>${ns.map(n=>`<tr><td>${n}</td><td>${best[n].b.w}×${best[n].b.r}</td><td>${best[n].last.w}×${best[n].last.r}</td></tr>`).join('')}</table></div>`:`<div class="card"><p class="mu">Tick off sets in Workout and your best sets show up here.</p></div>`);
  // history
  const hk=Object.keys(S.logs).sort().reverse().slice(0,10);
  o+=`<h3>Recent sessions</h3><div class="card">`+(hk.length?`<table>${hk.map(k=>{const l=S.logs[k],d=new Date(k+'T12:00:00'),sets=Object.values(l.sets).flat().filter(s=>s&&s.d).length;return `<tr><td>${DN[d.getDay()]} ${k.slice(5)}</td><td>${sets} sets${l.c&&l.c.d?' · ride '+(l.c.m||'✓'):''}${l.abs?' · abs':''}</td><td>${l.steps?l.steps+' st':''}</td></tr>`}).join('')}</table>`:`<p class="mu">No sessions yet.</p>`)+`</div>`;
  return o;
}

function viewPlan(){
  let o=`<h2>Weekly plan</h2><small>Strength + hypertrophy · optional cardio after lifting</small>`;
  DAYS.forEach(d=>{const p=P[d];o+=`<div class="card"><div class="eh"><b>${DN[d]} · ${p.n}</b></div>`+(p.off?'<small>Fully off</small>':`<small>${p.ex.map(e=>`${e[0]} ${e[1]}×${e[2]}`).join(' · ')}</small><br><small>Optional cycling: ${p.c[0]}, ${p.c[1]}${p.a?' · Abs: '+p.a:''}</small>`)+`</div>`});
  o+=`<button class="card tog${S.deload?' on':''}" data-a="deload"><span><b>Deload week</b><br><small>Optional · lifting sets −40%, cycling 10 min easy</small></span><i>${S.deload?'On':'Off'}</i></button>
  <h3>How to progress</h3><div class="card">Warm up with light sets. Leave 2–3 good reps in reserve. Rest 2–3 minutes on main lifts and 1–2 minutes on accessories. When every work set reaches the top of its range comfortably, add the smallest increment next time for that rep range. Record dumbbells per hand and split squats per leg.<p>Skip any movement that hurts or worsens symptoms. Start with light, comfortable squats. Use a lighter load on Saturday. Skip supported rows if uncomfortable. If fatigue builds and performance falls across sessions, take an extra rest day or an easier week. No need to make up missed sets. Keep rides conversational and skip them if uncomfortable.</p></div>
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
    t.classList.toggle('on',s.d);if(s.d)startT([{l:'Rest',s:S.rest}]);else stopT()}
  else if(a==='fill'){
    const name=p.ex[+t.dataset.e][0],last=lastSets(name,k),arr=lg(k).sets[name]=lg(k).sets[name]||[];
    const n=count(lg(k),p.ex[+t.dataset.e]);
    for(let i=0;i<n;i++){const l=last[i]||last[last.length-1];if(l&&!(arr[i]&&(arr[i].w||arr[i].r)))arr[i]={w:l.w,r:l.r,d:arr[i]&&arr[i].d}}
    save();render()}
  else if(a==='cd'){const c=lg(k).c;c.d=!c.d;if(c.d&&!c.m)c.m=S.deload?10:p.c[2];save();render()}
  else if(a==='ct'){const m=parseInt(lg(k).c.m)||+t.dataset.m;startT([{l:'Ride',s:m*60}])}
  else if(a==='iv'){const ph=[{l:'Warm-up',s:120}];for(let i=0;i<8;i++){ph.push({l:'HARD',s:30},{l:'Easy',s:90})}startT(ph.slice(1));}
  else if(a==='abs'){const L=lg(k);L.abs=!L.abs;save();render()}
  else if(a==='tstop')stopT();
  else if(a==='tskip'&&T){T.end=Date.now();tick()}
  else if(a==='body'){const kg=parseFloat($('#bk').value),wa=parseFloat($('#bw').value);if(!kg&&!wa)return alert('Enter weight or waist first.');
    const d=ymd(new Date()),ex=S.body.find(x=>x.d===d);if(ex){if(kg)ex.kg=kg;if(wa)ex.waist=wa}else S.body.push({d,kg:kg||0,waist:wa||0});
    S.body=S.body.map(x=>x);save();render()}
  else if(a==='deload'){S.deload=!S.deload;save();render()}
  else if(a==='exp'||a==='day'){const bl=new Blob([JSON.stringify(a==="day"?daily(k):S)],{type:'application/json'}),u=URL.createObjectURL(bl),l=document.createElement('a');l.href=u;l.download=(a==='day'?'workout-'+k:'gym-backup-'+ymd(new Date()))+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),30000)}
  else if(a==='imp')$('#fi').click();
  else if(a==='wipe'){if(confirm('Erase all workouts and body data? This cannot be undone.')){S={logs:{},body:[],rest:90,deload:false};save();render()}}
});
document.addEventListener('change',ev=>{
  const i=ev.target;
  if(i.id==='fi'){const f=i.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const d=JSON.parse(r.result);merge(d);render();alert('Import complete. See Progress for your history.')}catch(e){alert('That file is not a Gym Log backup.')}};r.readAsText(f);i.value="";return}
  const k=ymd(cur),p=P[cur.getDay()];
  if(i.dataset.f){const row=i.closest('.sr'),name=p.ex[+row.dataset.e][0],arr=lg(k).sets[name]=lg(k).sets[name]||[],s=arr[+row.dataset.i]=arr[+row.dataset.i]||{};
    const v=Number(i.value.replace(',','.'));s[i.dataset.f]=Number.isFinite(v)&&v>=0&&(i.dataset.f==='w'||Number.isInteger(v))&&i.value.trim()?v:null;if(s.d&&(s.w==null||!s.r)){s.d=false;row.querySelector('button').classList.remove('on')}save()}
  else if(i.dataset.k){const L=lg(k),f=i.dataset.k;if(f==='cm')L.c.m=parseInt(i.value)||'';else if(f==='note')L.note=i.value;else L[f]=parseInt(i.value)||'';save()}
});
render();
