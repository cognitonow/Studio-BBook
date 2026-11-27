import { initializeApp, getApps, getApp, FirebaseApp, FirebaseOptions } from "firebase/app";
import { getAuth, Auth } from "firebase/auth";

let app: FirebaseApp | undefined;
let auth: Auth | undefined;

function initializeFirebaseClient(config: FirebaseOptions) {
  if (!getApps().length) {
    app = initializeApp(config);
    auth = getAuth(app);
  } else {
    app = getApp();
    auth = getAuth(app);
  }
}

function getClientApp() {
  if (!app) {
    throw new Error("Firebase client has not been initialized. Call initializeFirebaseClient first.");
  }
  return app;
}

function getClientAuth() {
  if (!auth) {
    throw new Error("Firebase client has not been initialized. Call initializeFirebaseClient first.");
  }
  return auth;
}


export { initializeFirebaseClient, getClientApp, getClientAuth };