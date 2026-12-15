'use strict';
function calculate(V, ci, va, ca, target=null) {
  if (![V,ci,va,ca].every(Number.isFinite) || V<=0 || va<0 || va>=V || ci<0 || ci>100 || ca<0 || ca>100 || (target!==null&&(!Number.isFinite(target)||target<0||target>100))) throw new RangeError('Enter a positive capacity, an added volume below capacity and concentrations from 0 to 100%.');
  const share=va/V, existing=V-va, minimum=ci*(1-share), maximum=minimum+100*share, final=minimum+ca*share;
  const result={share,existing,minimum,maximum,final,plan:null};
  if(target===null) return result;
  const eps=1e-9;
  if(target<minimum-eps) {
    const drain=Math.max(0, Math.min(existing, existing-V*target/ci));
    result.plan={kind:'drain',drain,water:va+drain,remaining:existing-drain};
  } else if(target>maximum+eps) {
    result.plan={kind:'high',volume:100>ci?V*(target-ci)/(100-ci):null};
  } else if(va===0) {
    result.plan={kind:'already'};
  } else {
    result.plan={kind:'direct',required:Math.max(0,Math.min(100,(target-minimum)/share))};
  }
  return result;
}
if(typeof module==='object' && module.exports) module.exports={calculate}; else globalThis.Concentration={calculate};
