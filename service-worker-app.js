// service-worker-app.js - simple cache and push handler for public app
const CACHE = 'mbbs-app-v1';
const assets = ['app.html','style.css','main.js','logo.png','index.html','manifest-app.json'];

self.addEventListener('install', (e)=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets))); self.skipWaiting(); });
self.addEventListener('activate', (e)=>{ e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', (e)=>{
  e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request)));
});

self.addEventListener('push', function(event){
  let data = event.data ? event.data.json() : { title:'MBBSanon', body:'New message' };
  const options = { body: data.body, icon: 'logo.png', badge: 'logo.png', data: data.url || 'app.html' };
  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', function(event){
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data || 'app.html'));
});