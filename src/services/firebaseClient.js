import { firebaseConfig, isFirebaseConfigured } from '../config/firebaseConfig.js';

let cachedSdk = null;

/**
 * Lazily loads Firebase v10 modular SDK from CDN only when firebaseConfig keys are populated.
 * Keeps Demo Mode zero-network and offline-friendly when keys are empty.
 */
export async function getFirebaseClients() {
  if (!isFirebaseConfigured()) {
    return null;
  }
  if (cachedSdk) {
    return cachedSdk;
  }

  const [appMod, authMod, fsMod] = await Promise.all([
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js'),
    import('https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js'),
  ]);

  const existingApps = appMod.getApps();
  const app = existingApps.length > 0 ? existingApps[0] : appMod.initializeApp(firebaseConfig);
  const auth = authMod.getAuth(app);
  const db = fsMod.getFirestore(app);

  cachedSdk = {
    app,
    auth,
    db,
    authMod,
    fsMod,
  };
  return cachedSdk;
}
