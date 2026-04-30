import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyBFmX1WaXP-Daj06UoRXiLs7KqcYPImOyg",
  authDomain: "blog-ba05a.firebaseapp.com",
  projectId: "blog-ba05a",
  storageBucket: "blog-ba05a.firebasestorage.app",
  messagingSenderId: "1064865911659",
  appId: "1:1064865911659:web:7a8d48d7b9a6fb0ac6f22e",
  measurementId: "G-NFXEHYD6C2",
};

export const app = initializeApp(firebaseConfig);

export const analyticsPromise = isSupported().then((supported) =>
  supported ? getAnalytics(app) : null
);
