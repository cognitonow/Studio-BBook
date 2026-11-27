
import * as admin from 'firebase-admin';
import { SecretManagerServiceClient } from '@google-cloud/secret-manager';
import { getStorage as getAdminStorage } from 'firebase-admin/storage';

// Global promise to hold the initialization process.
let adminInitPromise: Promise<admin.app.App> | null = null;

const initializeFirebaseAdminApp = async (): Promise<admin.app.App> => {
    // Check if an app is already initialized.
    if (admin.apps.length > 0) {
        console.log('[Firebase Admin SDK] Using existing app.');
        return admin.app();
    }

    try {
        const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
        const secretName = process.env.FIREBASE_SERVICE_ACCOUNT_SECRET_NAME;

        if (!projectId) {
            throw new Error('The NEXT_PUBLIC_FIREBASE_PROJECT_ID environment variable must be set.');
        }

        // If a secret name is provided, try to fetch the service account key.
        // Otherwise, fall back to Application Default Credentials (ADC).
        if (secretName) {
            console.log(`[Firebase Admin SDK] Initializing with credentials from Secret Manager: ${secretName}`);
            const secretClient = new SecretManagerServiceClient();
            const secretVersionName = `projects/${projectId}/secrets/${secretName}/versions/latest`;
            
            try {
                const [version] = await secretClient.accessSecretVersion({ name: secretVersionName });
                const payload = version.payload?.data?.toString();
                if (!payload) {
                    throw new Error('The secret payload is empty.');
                }
                const serviceAccount = JSON.parse(payload);

                return admin.initializeApp({
                    credential: admin.credential.cert(serviceAccount),
                    projectId,
                    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
                });
            } catch (secretError: any) {
                console.warn(`[Firebase Admin SDK] Failed to fetch secret ${secretName}. Falling back to ADC. Error: ${secretError.message}`);
            }
        }

        // Default to Application Default Credentials (ADC)
        console.log('[Firebase Admin SDK] Initializing with Application Default Credentials (ADC).');
        return admin.initializeApp({
            credential: admin.credential.applicationDefault(),
            projectId,
            storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
        });

    } catch (error: any) {
        // Handle race conditions where another request might have initialized the app.
        if (error.message.includes('already exists')) {
            console.log('[Firebase Admin SDK] Initialization race condition caught. Using existing app.');
            return admin.app();
        }
        console.error(`[Firebase Admin SDK] FATAL: Initialization failed. Error: ${error.message}`);
        throw new Error(`Firebase Admin SDK failed to initialize: ${error.message}`);
    }
};

const getFirebaseAdminApp = (): Promise<admin.app.App> => {
    if (!adminInitPromise) {
        adminInitPromise = initializeFirebaseAdminApp();
    }
    return adminInitPromise;
};

let cachedWebAppConfig: any;
let webAppConfigPromise: Promise<any> | null = null;

async function getFirebaseWebAppConfig() {
    if (cachedWebAppConfig) {
        return cachedWebAppConfig;
    }

    if (webAppConfigPromise) {
        return webAppConfigPromise;
    }

    webAppConfigPromise = (async () => {
        try {
            // FIRST: Check if the config is already available in the environment variables.
            // This is the most efficient and reliable method in App Hosting.
            if (process.env.NEXT_PUBLIC_FIREBASE_API_KEY) {
                console.log('[App Hosting] Constructing Firebase web app config from environment variables.');
                const config = {
                    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
                    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
                    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
                    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
                    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
                    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
                };
                cachedWebAppConfig = config;
                return config;
            }

            // SECOND: Fallback to fetching from Secret Manager if variables are missing.
            console.log('[App Hosting] Fetching Firebase web app config from Secret Manager...');
            const secretClient = new SecretManagerServiceClient();
            const secretName = process.env.FIREBASE_WEBAPP_CONFIG_SECRET_NAME;
            const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

            if (!secretName || !projectId) {
                throw new Error('Required configuration (secret name or project ID) is missing.');
            }

            const secretVersionName = `projects/${projectId}/secrets/${secretName}/versions/latest`;
            const [version] = await secretClient.accessSecretVersion({ name: secretVersionName });
            const payload = version.payload?.data?.toString();
            
            if (!payload) {
                throw new Error('The secret payload is empty.');
            }

            cachedWebAppConfig = JSON.parse(payload);
            return cachedWebAppConfig;
        } catch(error: any) {
            console.error(`[App Hosting] Failed to retrieve Firebase web app config: ${error.message}`);
            // On failure, nullify the promise to allow subsequent calls to retry.
            webAppConfigPromise = null;
            throw error; 
        }
    })();

    return webAppConfigPromise;
}

const getDb = async () => {
    const currentApp = await getFirebaseAdminApp();
    return admin.firestore(currentApp);
}

const getAdminAuth = async () => {
    const currentApp = await getFirebaseAdminApp();
    return admin.auth(currentApp);
}

const getStorage = async () => {
    const currentApp = await getFirebaseAdminApp();
    return getAdminStorage(currentApp);
}

export { getDb, getAdminAuth, getStorage, getFirebaseAdminApp, getFirebaseWebAppConfig };
