// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { getStorage } from "firebase/storage"; // Import getStorage

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// IMPORTANT: Replace this with your own Firebase project configuration!
const firebaseConfig = {
  apiKey: "AIzaSyDuQotKobTLWZZ1ZYsmpLpXRYkAUnA4B0s",
  authDomain: "universe-6c767.firebaseapp.com",
  projectId: "universe-6c767",
  storageBucket: "universe-6c767.appspot.com", // Corrected storage bucket
  messagingSenderId: "585092839396",
  appId: "1:585092839396:web:b6f014fa5dd70566cef9f1"
};


// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

// Initialize Firebase Authentication and get a reference to the service
const auth = getAuth(app);

// Initialize Firebase Storage and get a reference to the service
const storage = getStorage(app);

// Export the instances for use in other components
export { db, auth, storage }; // Export storage
