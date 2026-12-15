'use strict';
// Network-first: refresh assets online; fall back to the last successful copy.
const ROOT=self.registration.scope;
const PREFIX='liquid-concentration:'+ROOT+':';
const CACHE=PREFIX+'offline';
const INDEX=new URL('index.html',ROOT).href;
const ASSETS=['index.html','style.css','calculator.js','app.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/apple-touch-icon.png'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(ASSETS.map(url=>new Request(url,{cache:'reload'})));
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(ROOT))return;
  const url=new URL(req.url);url.search='';url.hash='';
  const nav=req.mode==='navigate'&&(url.href===ROOT||url.href===INDEX);
  if(!nav&&!ASSETS.includes(url.href))return;
  const key=nav?INDEX:url.href;
  event.respondWith((async()=>{
    let res;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),4000);
    try{res=await fetch(req,{cache:'no-cache',signal:controller.signal});}catch(e){}finally{clearTimeout(timer);}
    if(res&&res.ok){
      try{const cache=await caches.open(CACHE);await cache.put(key,res.clone());}catch(e){}
      return res;
    }
    try{const cached=await caches.match(key,{cacheName:CACHE});if(cached)return cached;}catch(e){}
    return res||new Response('Offline. Open the calculator online first.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8'}});
  })());
});
