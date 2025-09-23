// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDu6EjTMcY4w34MdB-0ZAd8UY0g2Enn2Xg",
  authDomain: "studio-4085586342-b0a88.firebaseapp.com",
  projectId: "studio-4085586342-b0a88",
  storageBucket: "studio-4085586342-b0a88.firebasestorage.app",
  messagingSenderId: "82115685177",
  appId: "1:82115685177:web:b56dd5c96c9f52276d56e8"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
