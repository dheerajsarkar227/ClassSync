/**
 * ClassSync Firebase Configuration Template
 * ----------------------------------------
 * Leave all fields empty ('') to run in Demo Mode (LocalStorage + multi-tab BroadcastChannel sync).
 *
 * To enable Live Cloud Sync across students' & professors' phones:
 * 1. Open https://console.firebase.google.com and create a project (e.g. "classsync-college").
 * 2. Enable Authentication -> Sign-in method:
 *    - Enable "Email/Password" (for Professors)
 *    - Enable "Anonymous" (for fast Student/CR classroom join with Name + Roll No.)
 * 3. Create a Cloud Firestore database (Production mode) and deploy `firestore.rules` from this repo.
 * 4. Add a Web App in Project Settings -> copy the `firebaseConfig` object below.
 * 5. Reload the app (or rebuild the Android APK). The badge will switch to "Live Cloud Sync (Firebase)".
 */
export const firebaseConfig = {
  apiKey: '',
  authDomain: '',
  projectId: '',
  storageBucket: '',
  messagingSenderId: '',
  appId: '',
};

export function isFirebaseConfigured() {
  const required = ['apiKey', 'authDomain', 'projectId', 'appId'];
  return required.every((key) => {
    const val = String(firebaseConfig[key] || '').trim();
    return val.length > 0 && !val.startsWith('YOUR_');
  });
}
