// Firebase App (the core Firebase SDK)
const firebaseConfig = {
  apiKey: "AIzaSyDaOs3Xo9j3HbstLiQocn7UnXdgQx_5yQs",
  authDomain: "barber-shop-booking-715.firebaseapp.com",
  projectId: "barber-shop-booking-715",
  storageBucket: "barber-shop-booking-715.firebasestorage.app",
  messagingSenderId: "132651897746",
  appId: "1:132651897746:web:e988f7fcbe21769f31674b"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);

// Firebase services
const db = firebase.firestore();
const auth = firebase.auth();