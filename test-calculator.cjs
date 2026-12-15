'use strict';
const {calculate}=require('./calculator.js');
function runTests(calc) {
  let n=0;
  const eq=(actual,expected)=>{n++;if(Math.abs(actual-expected)>1e-8||!Number.isFinite(actual))throw Error('Expected '+expected+', received '+actual)};
  const is=(actual,expected)=>{n++;if(actual!==expected)throw Error('Expected '+expected+', received '+actual)};
  eq(calc(3000,12,500,0).final,10);
  eq(calc(3000,12,750,0).final,9);
  eq(calc(3000,12,1000,3).final,9);
  eq(calc(3000,12,500,100).final,80/3);
  let p=calc(3000,12,500,0,9).plan;
  is(p.kind,'drain');eq(p.drain,250);eq(p.water,750);eq(p.remaining*12/3000,9);
  p=calc(3000,12,1000,0,9).plan;is(p.kind,'direct');eq(p.required,3);
  p=calc(3000,12,500,0,0).plan;eq(p.drain,2500);eq(p.water,3000);
  p=calc(3000,12,0,0,9).plan;eq(p.drain,750);
  is(calc(3000,12,0,0,12).plan.kind,'already');
  is(calc(3000,0,0,0,0).plan.kind,'already');
  p=calc(3000,12,500,0,30).plan;is(p.kind,'high');eq(p.volume,3000*18/88);
  is(calc(3000,12,500,0,100).plan.kind,'high');
  eq(calc(10,100,1,100).final,100);
  for(const args of [[0,12,0,0],[10,12,10,0],[10,-1,1,0],[10,12,1,101],[10,12,1,0,101],[10,12,-1,0],[10,12,NaN,0]]) {
    let thrown=false;try{calc(...args)}catch(e){thrown=e instanceof RangeError}is(thrown,true);
  }
  for(let i=1;i<=50;i++){
    const v=3000, ci=i*1.9, a=i*37, ca=100-i, t=calc(v,ci,a,ca).final;
    eq(calc(v,ci,a,0,t).plan.required,ca);
    const low=calc(v,ci,a,0).minimum/2, plan=calc(v,ci,a,0,low).plan;
    eq(plan.remaining*ci/v,low);eq(plan.remaining+plan.water,v);
  }
  return n;
}
console.log('Passed '+runTests(calculate)+' mathematical assertions.');
