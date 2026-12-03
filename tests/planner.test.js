const test=require('node:test');
const assert=require('node:assert/strict');
const {services,schedule,defaults}=require('../src/planner');
const school=services[0];
test('Both default vehicles serve all requested pickups before the deadline',()=>{
  for(const service of services){
    const p=schedule(service,defaults(service));
    assert.equal(p.stops.length,3);
    assert.equal(p.start+p.duration,service.due);
    assert.deepEqual(p.waiting,[]);
  }
});
test('Zero spaces, earliest departure and short ride limits leave requests visible',()=>{
  for(const config of [{bays:0,seats:0},{due:420},{limit:5}]){
    const p=schedule(school,{...defaults(school),...config});
    assert.equal(p.stops.length,0);
    assert.deepEqual(p.waiting,[0,1,2]);
  }
});
test('All allocations respect capacity, ride duration, time ordering and complete accounting',()=>{
  for(const v of services)for(const bays of [0,1,2])for(const seats of [0,1,3])
    for(const limit of [5,15,25,40,90])for(const due of [420,440,540]){
      const p=schedule(v,{bays,seats,limit,due});
      const used=p.stops.reduce((sum,t)=>sum+v.riders[t.i][2],0);
      assert.ok(used<=bays && p.stops.length-used<=seats && p.start>=420);
      assert.ok(p.stops.every((t,i)=>p.end-t.time<=limit && t.time<p.end && (!i||p.stops[i-1].time<t.time)));
      assert.deepEqual([...p.stops.map(t=>t.i),...p.waiting].sort(),[0,1,2]);
    }
});
test('Configuration rejects fractions, missing values and invalid times',()=>{
  for(const bad of [{bays:1.5},{due:NaN},{limit:-1},{seats:null}]){
    assert.throws(()=>schedule(school,{...defaults(school),...bad}));
  }
});
