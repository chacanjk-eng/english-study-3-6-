import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Read config (or embed from firebase-applet-config.json for ease of deployment/security)
const firebaseConfig = {
  projectId: "gen-lang-client-0246479356",
  appId: "1:847551304192:web:ff4a37c418ee34b43abee5",
  apiKey: "AIzaSyAYMkyE6kNIqgicTFRr7RO_wOV6nR74N-Q",
  authDomain: "gen-lang-client-0246479356.firebaseapp.com",
  firestoreDatabaseId: "ai-studio-0966241f-e11a-4757-a043-c77846d6d6a6",
  storageBucket: "gen-lang-client-0246479356.firebasestorage.app",
  messagingSenderId: "847551304192"
};

const app = initializeApp(firebaseConfig);

// Initialize Firestore with custom databaseId using standard getFirestore syntax
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

export default app;
