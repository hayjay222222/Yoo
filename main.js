// main.js - shared Firebase + logic (ES module style where possible)
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, onSnapshot, query, orderBy, setDoc, doc } from "https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js";
import { getMessaging, getToken, onMessage } from "https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging.js";

const firebaseConfig = {
  apiKey: "AIzaSyCbukL0eeTLZ7Hw7zhJaZkggGLutw_Z4RY",
  authDomain: "ajayi-42da6.firebaseapp.com",
  projectId: "ajayi-42da6",
  storageBucket: "ajayi-42da6.firebasestorage.app",
  messagingSenderId: "828149362211",
  appId: "1:828149362211:web:3d0c1657e776c6dd5fcb96"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const messagesCol = collection(db,'messages');
const broadcastsCol = collection(db,'broadcasts');
const tokensCol = collection(db,'fcmTokens');

// Expose MBBS helpers to window for simple pages
window.MBBS = {
  sendMessage: async (text) => {
    return addDoc(messagesCol, { text, createdAt: serverTimestamp() });
  },
  sendBroadcast: async (text) => {
    // admin writes broadcast doc - Cloud Function should pick this up and send FCM to tokens
    return addDoc(broadcastsCol, { text, createdAt: serverTimestamp() });
  }
};

// Register appropriate service worker depending on page
(async function registerSW(){
  const path = location.pathname.split('/').pop();
  try{
    if(path === 'app.html'){
      if('serviceWorker' in navigator) await navigator.serviceWorker.register('service-worker-app.js');
    } else if(path === 'view.html'){
      if('serviceWorker' in navigator) await navigator.serviceWorker.register('service-worker-admin.js');
    }
  }catch(e){console.error('SW reg failed',e)}
})();

// Setup FCM - request permission and save token for public app
(async function setupFCM(){
  try{
    const messaging = getMessaging();
    const permission = await Notification.requestPermission();
    if(permission === 'granted'){
      const token = await getToken(messaging, { vapidKey: '' }).catch(()=>null);
      if(token){
        // store token for broadcast targeting
        await setDoc(doc(db,'fcmTokens', token), { token, createdAt: serverTimestamp() });
      }
    }
    // Listen for foreground messages
    onMessage(messaging, (payload)=>{
      console.log('Message in foreground', payload);
      // show simple alert or do UI action
      if(payload && payload.notification){
        alert(payload.notification.title + "\n" + payload.notification.body);
      }
    });
  }catch(e){ console.warn('FCM setup failed', e) }
})();

// Admin page: live list of messages
(function adminLive(){
  if(location.pathname.endsWith('view.html')){
    const list = document.getElementById('messagesList');
    const q = query(messagesCol, orderBy('createdAt','desc'));
    onSnapshot(q, (snap)=>{
      list.innerHTML='';
      snap.forEach(d=>{
        const data = d.data();
        const el = document.createElement('div');
        el.className='msgcard';
        el.innerHTML = `<div class="meta">${(data.createdAt && data.createdAt.toDate)?data.createdAt.toDate().toLocaleString():''}</div><div class="body">${escapeHtml(data.text)}</div>`;
        list.appendChild(el);
      });
    });
  }

  if(location.pathname.endsWith('app.html')){
    // listen for broadcasts and show announcements
    const ann = document.getElementById('announceList');
    if(!ann) return;
    const q2 = query(broadcastsCol, orderBy('createdAt','desc'));
    onSnapshot(q2, (snap)=>{
      ann.innerHTML='';
      snap.forEach(d=>{
        const data = d.data();
        const el = document.createElement('div');
        el.className='msgcard';
        el.innerHTML = `<div class="meta">${(data.createdAt && data.createdAt.toDate)?data.createdAt.toDate().toLocaleString():''}</div><div class="body">${escapeHtml(data.text)}</div>`;
        ann.appendChild(el);
      });
      if(snap.size>0) document.getElementById('announcements').style.display='block';
    });
  }
})();

function escapeHtml(s){ if(!s) return ''; return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
