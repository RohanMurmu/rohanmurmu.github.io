const CACHE='city-guide-v9';
const ASSETS=['./','./index.html','./app.js','./style.css','./manifest.json','./icons/icon-192.png','./icons/icon-512.png','./assets/logo.jpg','./assets/banner.jpg','./assets/sunset.jpg','./assets/skyline.jpg','./assets/mosque.jpg','./assets/road.jpg','./assets/eid.jpg'];
const CODE=['./','./index.html','./app.js','./style.css','./manifest.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('message',e=>{if(e.data==='skipWaiting')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin)return; // sheet requests go straight to network
  const path='./'+u.pathname.replace(/^\//,'');
  if(CODE.includes(path)){
    // network-first for the app itself: a refresh always shows the newest build, cache is the offline fallback
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'))));
  }else{
    // cache-first for photos and icons so they work offline, network fills any miss
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r;})));
  }
});
