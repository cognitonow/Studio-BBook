# Next.js Firebase Authentication Architecture

This document outlines the authentication architecture for this Next.js application, which uses a combination of Firebase, Application Default Credentials (ADC), and Google Secret Manager for a secure and scalable setup.

## 1. Overview

This project uses a hybrid authentication model where both the client-side and server-side Firebase configurations are securely fetched from Google Secret Manager.

-   **Client-Side (Browser):** The Next.js frontend uses the Firebase Client SDK for user authentication. The necessary configuration for this SDK is fetched from Secret Manager on the server during the initial page render and is then passed to the client, avoiding any exposure of keys in source code or client-side environment variables.
-   **Server-Side (Next.js Server):** The Next.js server environment (for API routes, server components, etc.) uses the Firebase Admin SDK. It authenticates with elevated privileges using a service account key that is also securely retrieved from Google Secret Manager.

This unified approach ensures that no sensitive Firebase credentials or configuration details are stored directly in the codebase or exposed in browser-accessible files.

---

## 2. Server-Side Logic & Secret Manager Integration

The core of this architecture is in `src/lib/firebase-server.ts`, which handles the retrieval of both client and server configurations.

### Server-Side Admin SDK Initialization
1.  **Application Default Credentials (ADC):** The server environment (e.g., Google Cloud Run) is granted an IAM service account identity. When running locally, the `gcloud` CLI provides these credentials via `gcloud auth application-default login`.
2.  **Secret Fetching:** When the server needs to perform an admin-level Firebase action, `initializeFirebaseAdmin` is called. It uses ADC to authenticate with the Google Secret Manager API and fetches the **Firebase Admin Service Account JSON key** from a specified secret.
3.  **SDK Initialization:** The fetched service account key is used to initialize the Firebase Admin SDK, granting it administrative access to the project.

### Client-Side Config Initialization
1.  **Server-Side Fetch:** In the main layout file (`src/app/layout.tsx`), which is an async Server Component, the `getFirebaseWebAppConfig` function is called before the page is rendered.
2.  **Secret Fetching:** This function, similar to the admin logic, uses ADC to connect to Secret Manager and retrieves the **Firebase Client Configuration JSON** from a different, specified secret.
3.  **Secure Injection:** This configuration is then passed as a prop to a client-side component (`AuthInitializer`), which uses it to initialize the Firebase Client SDK in the user's browser.

---

## 3. Local Development Setup

To run this application locally, you must authenticate with Google Cloud and set up your environment variables to point to your secrets.

### Step 1: Authenticate with gcloud
You must provide Application Default Credentials so the server can access Secret Manager.
```bash
gcloud auth application-default login
```

### Step 2: Create Secrets in Secret Manager
You need two secrets in your Google Cloud project:

1.  **Firebase Service Account Key:**
    *   Go to **Firebase Console > Project Settings > Service accounts**.
    *   Generate a new private key and a JSON file will be downloaded.
    *   Create a new secret in Secret Manager (e.g., `firebase-service`).
    *   **Value:** Paste the entire content of the downloaded JSON file.

2.  **Firebase Client Configuration:**
    *   Go to **Firebase Console > Project Settings > General**.
    *   In the "Your apps" section, select your web app.
    *   Under "Firebase SDK snippet", select the "Config" option and copy the JSON object.
    *   Create a new secret in Secret Manager (e.g., `firebase-client-config-v1`).
    *   **Value:** Paste the client configuration JSON object.

### Step 3: Configure Environment Variables
Create a `.env.local` file in the root of your project with the following content.

```env
# The Project ID for your Firebase project
NEXT_PUBLIC_FIREBASE_PROJECT_ID=beauty-book-14zko

# The name of the secret containing the Firebase Admin SDK service account key
FIREBASE_SERVICE_ACCOUNT_SECRET_NAME=firebase-service

# The name of the secret containing the Firebase client-side configuration JSON
FIREBASE_WEBAPP_CONFIG_SECRET_NAME=firebase-client-config-v1

# The URL of your Firebase storage bucket
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=beauty-book-14zko.appspot.com
```

### Step 4: Permissions
Make sure the IAM user you logged in with (`gcloud auth...`) has the **Secret Manager Secret Accessor** role for both secrets you created.

---

## 4. Cross-Origin Resource Sharing (CORS) Configuration

When running the Next.js development server in a cloud-based environment like Google Cloud Workstations, you may encounter cross-origin errors. To resolve these, you need to configure the `allowedDevOrigins` setting in your `next.config.mjs` file to explicitly allow requests from the Cloud Workstation's origin.

The following snippet should be added to your `next.config.mjs` file. It dynamically constructs the correct origin pattern based on the `CLOUD_WORKSTATION_CLUSTER` environment variable.

```javascript
// next.config.mjs

/** @type {import('next').NextConfig} */
const nextConfig = {
  // ... other configurations
  allowedDevOrigins: (() => {
    if (process.env.NODE_ENV !== 'development') {
      return [];
    }
    const clusterId = process.env.CLOUD_WORKSTATION_CLUSTER || 'cluster-ikslh4rdsnbqsvu5nw3v4dqjj2';
    return [`*.${clusterId}.cloudworkstations.dev`];
  })(),
  // ... other configurations
};

export default nextConfig;
```

This configuration ensures that requests from any subdomain of your Cloud Workstation cluster are allowed, preventing cross-origin errors during development.

---

This setup provides a robust, secure, and scalable authentication system for your application.
