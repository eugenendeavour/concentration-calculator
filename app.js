'use strict';
(() => {
  const $=id=>document.getElementById(id);
  const ids=['capacity','current','volume','added','target'];
  const defaults={capacity:3000,current:12,volume:750,added:0,target:9,enabled:false};
  const key='liquid-concentration.settings.v3';
  const roundAdded=n=>Number.isFinite(n)&&n>=0&&n<=100?Math.round((n+Number.EPSILON)*10)/10:n;
  let saved={...defaults};
  try {const data=JSON.parse(localStorage.getItem(key)||'null');if(data){for(const id of ids)if(typeof data[id]==='number'&&Number.isFinite(data[id]))saved[id]=data[id];saved.enabled=data.enabled===true;Concentration.calculate(saved.capacity,saved.current,saved.volume,saved.added,saved.target);}}catch(e){saved={...defaults};}
  const fmt=n=>Number(n.toFixed(4)).toLocaleString('en-GB',{maximumFractionDigits:4});
  const percent=n=>fmt(n)+'%';
  const finalPercent=n=>n.toLocaleString('en-GB',{maximumFractionDigits:1})+'%';
  const litres=n=>fmt(n)+' L';
  const read=()=>Object.fromEntries(ids.map(id=>[id,id==='added'?roundAdded($(id).valueAsNumber):$(id).valueAsNumber]));
  let required=null;
  function updateRanges(v){
    if(Number.isFinite(v.capacity)&&v.capacity>0){
      const step=v.capacity>=100?1:Math.min(.01,v.capacity/100);
      const max=Math.max(0,Math.ceil(v.capacity/step-1)*step);
      $('volume-range').step=String(step);
      $('volume-range').max=String(max);
    }
    for(const id of ['current','volume','added','target'])if(Number.isFinite(v[id]))$(id+'-range').value=String(v[id]);
  }
  function setValues(v){for(const id of ids)$(id).value=String(id==='added'?roundAdded(v[id]):v[id]);$('target-enabled').checked=v.enabled;render();}
  function hidePlans(){for(const id of ['direct-plan','drain-plan','high-plan'])$(id).hidden=true;required=null;}
  function render(){
    const v=read(),enabled=$('target-enabled').checked;
    $('target-body').hidden=!enabled; $('target-switch-text').textContent=enabled?'On':'Off';
    updateRanges(v);hidePlans();
    $('plan-text').textContent='';$('plan').dataset.kind='';
    let r;
    try{r=Concentration.calculate(v.capacity,v.current,v.volume,v.added,enabled?v.target:null);}
    catch(e){
      $('error').textContent=e.message;$('error').hidden=false;
      for(const id of ['result','existing-volume','added-volume','limits'])$(id).textContent='—';
      $('existing-bar').style.width='0%';$('added-bar').style.width='0%';$('tank').setAttribute('aria-label','Invalid parameters');return;
    }
    $('error').hidden=true;
    $('result').textContent=finalPercent(r.final);
    $('existing-volume').textContent=litres(r.existing);$('added-volume').textContent=litres(v.volume);
    $('existing-bar').style.width=(100*(1-r.share))+'%';$('added-bar').style.width=(100*r.share)+'%';
    $('tank').setAttribute('aria-label','Existing '+litres(r.existing)+', added '+litres(v.volume));
    $('limits').textContent=fmt(r.minimum)+'–'+percent(r.maximum);
    if(r.plan){
      const p=r.plan;$('plan').dataset.kind=p.kind;
      if(p.kind==='direct'){
        required=roundAdded(p.required);
        const roundedFinal=Concentration.calculate(v.capacity,v.current,v.volume,required).final;
        const approximate=Math.abs(roundedFinal-v.target)>1e-8;
        $('plan-text').textContent=approximate?'Rounded to 0.1%; expected final concentration: '+finalPercent(roundedFinal)+'.':'Target is achievable with this top-up volume.';
        $('direct-plan').hidden=false;$('required').textContent=percent(required);
      }else if(p.kind==='drain'){
        $('plan-text').textContent='Topping up alone cannot reach this target.';
        $('drain-plan').hidden=false;$('drain').textContent=litres(p.drain);$('water').textContent=litres(p.water);$('drain-result').textContent=finalPercent(v.target);
      }else if(p.kind==='high'){
        $('plan-text').textContent='Target is too high for this volume. Water cannot increase concentration.';
        if(p.volume!==null&&p.volume<v.capacity){$('high-plan').hidden=false;$('high-volume').textContent=litres(p.volume);}
        else $('plan-text').textContent+=' The target would require replacing the entire tank.';
      }else $('plan-text').textContent='Current concentration already matches the target.';
    }
    try{localStorage.setItem(key,JSON.stringify({...v,target:Number.isFinite(v.target)&&v.target>=0&&v.target<=100?v.target:defaults.target,enabled}));}catch(e){}
  }
  for(const id of ids)$(id).addEventListener('input',render);
  function normaliseAdded(){
    const n=$('added').valueAsNumber;
    if(Number.isFinite(n)&&n>=0&&n<=100){$('added').value=String(roundAdded(n));render();}
  }
  $('added').addEventListener('change',normaliseAdded);
  $('added').addEventListener('blur',normaliseAdded);
  for(const id of ['current','volume','added','target'])$(id+'-range').addEventListener('input',e=>{$(id).value=e.target.value;render();});
  $('target-enabled').addEventListener('change',render);
  $('apply').addEventListener('click',()=>{if(required!==null){$('added').value=String(required);render();}});
  $('reset').addEventListener('click',()=>setValues(defaults));
  setValues(saved);
  if('serviceWorker' in navigator && window.isSecureContext){
    navigator.serviceWorker.register('./service-worker.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{$('offline-status').textContent='Ready for offline use';}).catch(()=>{$('offline-status').textContent='Offline setup unavailable';});
  }else $('offline-status').textContent='HTTPS required for offline use';
})();
