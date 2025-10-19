// This is a sample Firebase Cloud Function (Node.js) to send FCM to tokens
// Deploy under functions/ in your Firebase project. This file is a helper example only.
const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.onBroadcastCreate = functions.firestore.document('broadcasts/{id}').onCreate(async (snap, context) => {
  const data = snap.data();
  const payload = {
    notification: {
      title: 'Anonymous Update',
      body: data.text,
      icon: '/logo.png'
    }
  };
  // get tokens
  const tokensSnap = await admin.firestore().collection('fcmTokens').get();
  const tokens = tokensSnap.docs.map(d => d.id);
  if(tokens.length === 0) return null;
  // send
  const res = await admin.messaging().sendToDevice(tokens, payload);
  return res;
});