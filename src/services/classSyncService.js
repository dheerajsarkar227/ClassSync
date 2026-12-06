import { isFirebaseConfigured } from '../config/firebaseConfig.js';
import { demoAdapter } from './demoAdapter.js';
import { firestoreAdapter } from './firestoreAdapter.js';

export const classSyncService = isFirebaseConfigured() ? firestoreAdapter : demoAdapter;
