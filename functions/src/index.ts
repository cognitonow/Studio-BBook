
import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();

/**
 * A Cloud Function that triggers when a new user is created in Firebase Authentication.
 *
 * This function creates a corresponding user document in Firestore, pre-populated with default values.
 * It serves as the single source of truth for user creation, eliminating race conditions
 * between the client and server.
 */
export const createUserDocument = functions.region("europe-west2").auth.user().onCreate(async (user) => {
  const { uid, email, displayName, photoURL } = user;

  // Define the new user document with all required fields from the UserSchema
  const newUserDocument = {
    id: uid, 
    uid: uid,
    name: displayName || "New User",
    email: email || "", // Ensure email is not null
    role: "user", // Default role
    createdAt: admin.firestore.FieldValue.serverTimestamp(), // Use server timestamp for consistency
    profilePictureUrl: photoURL || `https://i.pravatar.cc/150?u=${uid}`, // Provide a default avatar
    onboardingCompleted: false,
    favouriteProviders: [],
    badges: [],
  };

  try {
    // Set the new user document in the 'users' collection
    await admin.firestore().collection("users").doc(uid).set(newUserDocument);
    console.log(`Successfully created complete user document for UID: ${uid}`);
  } catch (error) {
    // Log the error and re-throw to allow for automatic retries by Firebase
    console.error(`Error creating user document for UID: ${uid}`, error);
    throw new functions.https.HttpsError("internal", "Could not create user document.");
  }
});
