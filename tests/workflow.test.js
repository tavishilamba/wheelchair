// Integration check with simulated DOM event targets and browser storage.
const test=require('node:test'),assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
function session(initial){
  const elements={},handlers={};let saved=initial;
  const element=k=>elements[k]??={focus(){}};
  const context=vm.createContext({
    document:{querySelector:element,addEventListener:(k,fn)=>handlers[k]=fn},
    window:{addEventListener(){}},
    localStorage:{getItem:()=>saved,setItem:(k,v)=>saved=v}
  });
  for(const file of ['planner.js','ui.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../src',file),'utf8'),context);
  return {click:dataset=>handlers.click({target:{closest:()=>({dataset})}}),
    html:()=>element('#workspace').innerHTML,saved:()=>saved,notice:()=>element('#notice').textContent};
}
test('Driver delay, pickup, reload and drop-off reach the individual family view',()=>{
  let s=session();
  s.click({view:2});const original=s.html().match(/class="eta">([0-9:]+)/)[1];
  s.click({view:1});s.click({action:'delay'});s.click({view:2});
  const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
  assert.equal(minutes(s.html().match(/class="eta">([0-9:]+)/)[1])-minutes(original),5);
  s.click({view:1});s.click({action:'advance'});
  s=session(s.saved());s.click({view:2});assert.match(s.html(),/Estimated drop-off/);
  s.click({view:1});for(let i=0;i<3;i++)s.click({action:'advance'});
  s.click({view:2});assert.match(s.html(),/Arrived at destination/);
});
test('Corrupt persisted data recovers to usable defaults',()=>{
  const s=session('{');assert.match(s.notice(),/unavailable/);assert.match(s.html(),/Maple Close/);
});
