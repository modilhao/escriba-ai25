// services/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut } from 'firebase/auth';

// TODO: Replace with your app's Firebase project configuration
const firebaseConfig = {
  apiKey: "AIzaSyABR7kJKJcxFvLDKa7HT9IKe4G35tJpfEY",
  authDomain: "escribaai-287f4.firebaseapp.com",
  projectId: "escribaai-287f4",
  storageBucket: "escribaai-287f4.firebasestorage.app",
  messagingSenderId: "979824995361",
  appId: "1:979824995361:web:6913934f53be0264cbc760",
  measurementId: "G-GB3TL7D3Y9"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export auth services
export const auth = getAuth(app);

// Export auth utilities to be used in the app
export {
    GoogleAuthProvider,
    signInWithPopup,
    onAuthStateChanged,
    signOut
};
