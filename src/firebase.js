import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import { getAnalytics, isSupported } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: 'AIzaSyBr0T34TM9uhOyS752dP_-Oh3qXe0awjGM',
  authDomain: 'xh-fashion-ca73b.firebaseapp.com',
  projectId: 'xh-fashion-ca73b',
  storageBucket: 'xh-fashion-ca73b.firebasestorage.app',
  messagingSenderId: '833026758295',
  appId: '1:833026758295:web:eae4ec18d2abbb1c44bbd2',
  measurementId: 'G-XD0E9MQ42Z',
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});
export const storage = getStorage(app);

// Analytics only runs in supported browser environments (avoids errors in sandboxed iframes/SSR)
export let analytics = null;
if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        analytics = getAnalytics(app);
      }
    })
    .catch(() => {
      analytics = null;
    });
}
