let admin;
try {
  admin = require('firebase-admin');
} catch (e) {
  admin = null;
}
const path = require('path');
const fs = require('fs');

let firebaseApp = null;
let db = null;
let auth = null;
let storage = null;

const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || path.join(__dirname, 'serviceAccountKey.json');

try {
  if (fs.existsSync(serviceAccountPath)) {
    const serviceAccount = require(serviceAccountPath);
    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || undefined
    });
    db = admin.firestore();
    auth = admin.auth();
    try {
      storage = admin.storage();
    } catch (e) {}
    console.log('[Firebase] Successfully initialized with serviceAccountKey.json');
  } else {
    console.warn(`[Firebase] serviceAccountKey.json not found at ${serviceAccountPath}. Please place your serviceAccountKey.json file in the /server directory.`);
  }
} catch (err) {
  console.error('[Firebase] Failed to initialize Firebase Admin:', err.message);
}

module.exports = {
  admin,
  firebaseApp,
  db,
  auth,
  storage,
  isInitialized: () => !!firebaseApp
};
