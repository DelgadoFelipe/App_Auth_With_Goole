import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDIU2lFv6BD0CJzGMIiY81s9rRKpEWsH3I",
  authDomain: "teste-44f9a.firebaseapp.com",
  projectId: "teste-44f9a",
  appId: "1:245827016252:web:ef46b3fa3091152dde5539",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
