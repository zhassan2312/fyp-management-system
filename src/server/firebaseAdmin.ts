import admin, { type ServiceAccount, type AppOptions } from 'firebase-admin';
import { env } from '../env';

// Firebase configuration for admin SDK
const firebaseConfig: Pick<AppOptions, 'projectId' | 'storageBucket'> = {
  projectId: env.FIREBASE_PROJECT_ID,
  storageBucket: env.FIREBASE_STORAGE_BUCKET,
};

console.log('Firebase admin configuration loaded', {
  projectId: firebaseConfig.projectId,
  storageBucket: firebaseConfig.storageBucket ? 'Set' : 'Missing'
});

if (!admin.apps.length) {
  let credential: admin.credential.Credential | undefined;

  // Use GOOGLE_SERVICE_KEY from validated env
  if (env.GOOGLE_SERVICE_KEY) {
    try {
      const serviceAccount: ServiceAccount = JSON.parse(env.GOOGLE_SERVICE_KEY);
      credential = admin.credential.cert(serviceAccount);
      console.log('Using Firebase service account from GOOGLE_SERVICE_KEY env variable', {
        environment: env.NODE_ENV || 'development'
      });
    } catch (error: any) {
      console.log('Failed to parse GOOGLE_SERVICE_KEY env variable', { error: error.message });
      throw new Error('Firebase service account configuration failed');
    }
  }

  admin.initializeApp({
    credential,
    projectId: firebaseConfig.projectId,
    storageBucket: firebaseConfig.storageBucket,
  });
}

// Admin SDK database for server-side operations
const adminDb = admin.firestore();

// Initialize bucket with explicit bucket name
let bucket: any;
try {
  if (env.FIREBASE_STORAGE_BUCKET) {
    bucket = admin.storage().bucket(env.FIREBASE_STORAGE_BUCKET);
    console.log('Firebase Storage bucket initialized successfully');
  } else {
    console.log('FIREBASE_STORAGE_BUCKET environment variable is not set');
  }
} catch (error: any) {
  console.log('Failed to initialize Firebase Storage bucket:', error.message);
}

export { 
  admin, 
  adminDb,
  bucket
};
