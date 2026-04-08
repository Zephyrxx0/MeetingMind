import { initializeApp, cert, getApps, App } from 'firebase-admin/app';
import { getFirestore, Firestore } from 'firebase-admin/firestore';

/**
 * Firebase Admin SDK Initialization
 * 
 * Uses Application Default Credentials (ADC) when running on GCP.
 * For local development, set FIREBASE_SERVICE_ACCOUNT environment variable
 * with the path to a service account JSON file or its JSON content.
 */

let app: App;

// Initialize Firebase app only once
if (getApps().length === 0) {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  
  if (serviceAccount) {
    try {
      // Try parsing as JSON first (if it's the actual JSON content)
      const credentials = JSON.parse(serviceAccount);
      app = initializeApp({
        credential: cert(credentials),
      });
      console.log('✅ Firebase initialized with service account credentials');
    } catch {
      // If parsing fails, treat it as a file path
      app = initializeApp({
        credential: cert(serviceAccount),
      });
      console.log('✅ Firebase initialized with service account file path');
    }
  } else {
    // Use Application Default Credentials (ADC) for GCP environments
    app = initializeApp();
    console.log('✅ Firebase initialized with Application Default Credentials (ADC)');
  }
} else {
  app = getApps()[0];
}

/**
 * Firestore database instance
 * Export this to use throughout the application for database operations
 */
export const db: Firestore = getFirestore(app);

// Configure Firestore settings for optimal performance
db.settings({
  ignoreUndefinedProperties: true,
});
