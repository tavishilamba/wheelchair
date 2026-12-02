const $=s=>document.querySelector(s);
const views=['Planner','Driver','Family'];
const titles=['Route planner','Driver pickups','Family arrivals'];
const intros=['Coordinate shared pickups for school and clinic journeys.','Follow your pickup list and update the journey as you go.','Check the latest pickup estimate for a demo passenger.'];
let view=0, selected=0, family='0-0';
const fresh=s=>({config:defaults(s),completed:0,delay:0,actual:[]});
const key='wayline-demo-v1';
let state=services.map(fresh);
function readState(){
  try{
    const raw=localStorage.getItem(key);
    if(!raw)return;
    const saved=JSON.parse(raw);
    if(!Array.isArray(saved)||saved.length!==services.length)throw Error();
    saved.forEach((s,i)=>{
      const plan=schedule(services[i],s.config);
      if(!Number.isInteger(s.completed)||s.completed<0||s.completed>plan.stops.length+1||
        !Number.isInteger(s.delay)||s.delay<0||s.delay>120||!Array.isArray(s.actual)||
        s.actual.length!==Math.min(s.completed,plan.stops.length)||
        s.actual.some(t=>!Number.isInteger(t)||t<420||t>840))throw Error();
    });
    state=saved;
  }catch{$('#notice').textContent='Saved progress is unavailable. Using the current demo session.'}
}
function save(message){
  try{localStorage.setItem(key,JSON.stringify(state))}catch{message+=' Changes last for this session only.'}
  $('#notice').textContent=message;
  render();
}
function status(s,p){
  if(!p.stops.length)return 'Unallocated';
  if(s.completed>p.stops.length)return 'Arrived';
  if(s.delay)return s.delay+' min late';
  return s.completed?'In service':'Scheduled';
}
function sidebar(){
  return '<aside><h2 class="section">Morning routes</h2>'+services.map((v,i)=>
    '<button class="route '+(i===selected?'selected':'')+'" aria-pressed="'+(i===selected)+'" data-route="'+i+'"><small>Route 0'+(i+1)+' · '+v.area+'</small><strong>'+v.name+'</strong><small>'+v.van+' · '+v.driver+'</small></button>').join('')+'</aside>';
}
function stop(marker,title,detail,time){
  return '<div class="stop"><span class="dot">'+marker+'</span><div><strong>'+title+'</strong><small>'+detail+'</small></div><time>'+clockTime(time)+'</time></div>';
}
function metric(value,label){return '<div><b>'+value+'</b><small>'+label+'</small></div>'}
function settings(s){
  return '<details><summary>Planning constraints</summary><form id="constraints">'+
    [['bays','Wheelchair spaces',0,4],['seats','Standard seats',0,8],['limit','Max ride (min)',5,90]].map(([k,label,min,max])=>
      '<label>'+label+'<input name="'+k+'" type="number" required min="'+min+'" max="'+max+'" value="'+s.config[k]+'"></label>').join('')+
    '<label>Arrive by<input type="time" name="due" min="07:00" max="12:00" required value="'+clockTime(s.config.due)+'"></label><button class="primary">Replan route</button></form></details>';
}
function routeView(){
  const v=services[selected],s=state[selected],p=schedule(v,s.config), started=s.completed||s.delay;
  const bays=p.stops.filter(t=>v.riders[t.i][2]).length;
  let html='<div class="grid">'+sidebar()+'<section class="panel"><div class="head"><div><small>Route 0'+(selected+1)+' / '+v.van+'</small><h2>'+v.name+'</h2></div><span class="badge">'+status(s,p)+'</span></div>'+
    '<div class="metrics">'+metric(p.stops.length,'Pickups')+metric(bays+' / '+s.config.bays,'Wheelchair spaces')+metric(p.stops.length-bays+' / '+s.config.seats,'Standard seats')+metric(p.duration+' min','Planned journey')+'</div>';
  if(p.stops.length){
    html+='<h3 class="section">Pickup sequence</h3>'+p.stops.map((t,n)=>{
      const [name,place,bay]=v.riders[t.i];
      return stop(n+1,place,name+' · '+(bay?'Wheelchair space':'Standard seat')+(n<s.completed?' · Picked up':''),s.actual[n]??(t.time+s.delay));
    }).join('')+stop('◆',v.name,'Drop-off · due '+clockTime(s.config.due),p.end+s.delay);
  }
  if(p.waiting.length) html+='<p class="warn"><b>Needs another ride</b><br>'+p.waiting.map(i=>v.riders[i][0]).join(', ')+' — outside this route’s capacity or timing limits.</p>';
  if(view===0)html+=started?'<p>Planning is locked while this journey is under way.</p>':settings(s);
  if(view===1 && p.stops.length && s.completed<=p.stops.length)
    html+='<div class="buttons"><button class="primary" data-action="advance">'+(s.completed===p.stops.length?'Confirm drop-off':'Confirm pickup · '+v.riders[p.stops[s.completed].i][0])+'</button>'+(s.delay<120?'<button data-action="delay">Report 5 min delay</button>':'')+'</div>';
  if(started)html+='<details><summary>Restart demo journey</summary><p>Clear pickup progress and delays for this route.</p><button data-action="restart">Restart this route</button></details>';
  return html+'</section></div>';
}
function familyView(){
  const [i,j]=family.split('-').map(Number),v=services[i],s=state[i],p=schedule(v,s.config);
  const n=p.stops.findIndex(t=>t.i===j), r=v.riders[j];
  const options=services.flatMap((service,a)=>service.riders.map((rider,b)=>'<option value="'+a+'-'+b+'" '+(family===a+'-'+b?'selected':'')+'>'+rider[0]+'</option>')).join('');
  const picked=n>=0&&s.completed>n, arrived=s.completed>p.stops.length;
  return '<section class="panel family"><label>Demo passenger<select id="family">'+options+'</select></label><hr><h2>'+r[0]+'’s journey</h2>'+
    (n<0?'<p class="warn">Awaiting another ride. A pickup estimate is unavailable.</p>':
    '<span class="badge">'+(arrived?'Arrived at destination':picked?'Picked up':status(s,p))+'</span><p>'+(arrived?'Drop-off time':picked?'Estimated drop-off':'Estimated pickup')+'</p><h3 class="eta">'+clockTime(picked?p.end+s.delay:p.stops[n].time+s.delay)+'</h3><p>'+r[1]+' → '+v.name+'</p><small>'+v.driver+' · '+v.van+' · Driver-reported updates</small>')+'</section>';
}
function render(){
  $('nav').innerHTML=views.map((name,i)=>'<button data-view="'+i+'" '+(view===i?'aria-current="page"':'')+'>'+name+'</button>').join('');
  $('h1').textContent=titles[view];$('#intro').textContent=intros[view];
  $('#workspace').innerHTML=view===2?familyView():routeView();
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.view!==undefined){view=Number(b.dataset.view);$('#notice').textContent='';render();$('nav [aria-current]').focus();return}
  if(b.dataset.route!==undefined){selected=Number(b.dataset.route);render();$('.route.selected').focus();return}
  const s=state[selected],p=schedule(services[selected],s.config);
  if(b.dataset.action==='delay'){s.delay=Math.min(120,s.delay+5);save('Arrival estimates updated.')}
  if(b.dataset.action==='advance'){
    if(s.completed<p.stops.length)s.actual.push(p.stops[s.completed].time+s.delay);
    s.completed++;save('Stop confirmed. Family arrival information updated.');
  }
  if(b.dataset.action==='restart'){Object.assign(s,{delay:0,completed:0,actual:[]});save('Journey progress cleared.')}
});
document.addEventListener('change',e=>{if(e.target.id==='family'){family=e.target.value;render();$('#family').focus()}});
document.addEventListener('submit',e=>{
  if(e.target.id!=='constraints')return;
  e.preventDefault();
  const f=new FormData(e.target), [h,m]=f.get('due').split(':').map(Number);
  const config={due:h*60+m,bays:Number(f.get('bays')),seats:Number(f.get('seats')),limit:Number(f.get('limit'))};
  const p=schedule(services[selected],config);state[selected].config=config;
  save('Route replanned. '+p.stops.length+' pickups assigned, '+p.waiting.length+' awaiting another ride.');
});
window.addEventListener('storage',e=>{if(e.key===key){readState();render()}});
readState();render();
