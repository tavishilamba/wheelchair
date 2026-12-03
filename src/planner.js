// All locations and journey times are synthetic demo fixtures.
const services = [
  {name:'Willow School', area:'North district', driver:'Alex Reed', van:'Minibus 01', bays:2, seats:3, due:540, riders:[
    ['Robin','Maple Close',1,1,4], ['Ash','Birch Avenue',0,4,5], ['Kit','Willow Lane',1,7,6]]},
  {name:'Cedar Clinic', area:'South district', driver:'Sam Lane', van:'Minibus 02', bays:1, seats:3, due:555, riders:[
    ['Jo','Cedar Grove',1,2,2], ['Lou','Elm Terrace',0,5,3], ['Ren','Orchard Road',0,8,4]]}
];
const depot = [0,0], destination = [10,6];
const drive = (a,b) => Math.max(2,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])*1.6));
const clockTime = m => String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
function defaults(service) {
  return {bays:service.bays,seats:service.seats,due:service.due,limit:40};
}
function schedule(service, config) {
  for (const [key,min,max] of [['bays',0,4],['seats',0,8],['due',420,720],['limit',5,90]]) {
    if (!Number.isInteger(config[key]) || config[key]<min || config[key]>max) throw Error('Invalid '+key);
  }
  let best={stops:[],duration:0,start:config.due,end:config.due};
  function visit(order, remaining, bays, seats) {
    let minutes=0, point=depot;
    const stops=order.map(i=>{
      const rider=service.riders[i], next=rider.slice(3);
      minutes+=drive(point,next);
      const offset=minutes;
      minutes+=rider[2]?5:2;
      point=next;
      return {i,offset};
    });
    if (order.length) {
      const duration=minutes+drive(point,destination), start=config.due-duration;
      if(start<420 || duration-stops[0].offset>config.limit) return;
      if(order.length>best.stops.length || (order.length===best.stops.length && duration<best.duration)) {
        best={stops:stops.map(s=>({...s,time:start+s.offset})),duration,start,end:config.due};
      }
    }
    for (const i of remaining) {
      const bay=service.riders[i][2];
      if(bays+bay<=config.bays && seats+1-bay<=config.seats)
        visit([...order,i],remaining.filter(j=>j!==i),bays+bay,seats+1-bay);
    }
  }
  visit([],service.riders.map((_,i)=>i),0,0);
  best.waiting=service.riders.map((_,i)=>i).filter(i=>!best.stops.some(s=>s.i===i));
  return best;
}
if(typeof module!=='undefined') module.exports={services,defaults,schedule,clockTime,drive};
