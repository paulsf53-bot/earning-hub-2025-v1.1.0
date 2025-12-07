import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyCKpQBW777j7FXl37VDTntzGVzXMcoC51I",
    authDomain: "earning-hub-8dff7.firebaseapp.com",
    projectId: "earning-hub-8dff7",
    storageBucket: "earning-hub-8dff7.firebasestorage.app",
    messagingSenderId: "520526532590",
    appId: "1:520526532590:web:595705a246b878d622c8ff",
    measurementId: "G-CQB856M0F3"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);