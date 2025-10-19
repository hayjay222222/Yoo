// service-worker-admin.js - admin side SW (listen to push and allow control features)
const CACHE = 'mbbs-admin-v1';
const assets = ['view.html','style.css','main.js','logo.png','index.html','manifest-admin.json'];

self.addEventListener('install', (e)=>{ e.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets))); self.skipWaiting(); });
self.addEventListener('activate', (e)=>{ e.waitUntil(self.clients.claim()); });

self.addEventListener('fetch', (e)=>{
  e.respondWith(caches.match(e.request).then(r=> r || fetch(e.request)));
});

self.addEventListener('push', function(event){
  let data = event.data ? event.data.json() : { title:'MBBSanon Admin', body:'New broadcast' };
  const options = { body: data.body, icon: 'logo.png', badge: 'logo.png', data: data.url || 'view.html' };
  event.waitUntil(self.registration.showNotification(data.title, options));
});

self.addEventListener('notificationclick', function(event){
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data || 'view.html'));
});