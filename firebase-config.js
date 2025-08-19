// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBQm9uBYEqrKTn794Vt3LZE6_9gX-g7FlI",
  authDomain: "learnify-1f08a.firebaseapp.com",
  projectId: "learnify-1f08a",
  storageBucket: "learnify-1f08a.firebasestorage.app",
  messagingSenderId: "876745251940",
  appId: "1:876745251940:web:ecc1fb29ed426d51c1d371"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app; 