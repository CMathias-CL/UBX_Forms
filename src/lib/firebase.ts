// src/lib/firebase.ts
import { initializeApp, getApp, getApps, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  projectId: "formflow-d26b7",
  appId: "1:841858662875:web:c6e26401d6bebdf3d6a7fe",
  storageBucket: "formflow-d26b7.firebasestorage.app",
  apiKey: "AIzaSyAMuw2biw2RM6IB13u5DNY2mFlcPcX86Ew",
  authDomain: "formflow-d26b7.firebaseapp.com",
  measurementId: "",
  messagingSenderId: "841858662875"
};

let app: FirebaseApp;
let db: Firestore;
let storage: FirebaseStorage;

function initializeFirebase() {
    if (!getApps().length) {
        app = initializeApp(firebaseConfig);
        db = getFirestore(app);
        storage = getStorage(app);
    } else {
        app = getApp();
        db = getFirestore(app);
        storage = getStorage(app);
    }
}

// Call initialization
initializeFirebase();

export { app, db, storage };
