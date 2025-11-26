import { Platform } from 'react-native';
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getDatabase, Database } from 'firebase/database';
import { getAuth, Auth } from 'firebase/auth';
import { getMessaging, Messaging, isSupported } from 'firebase/messaging';

// Firebase 설정 타입
export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  databaseURL: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  // FCM 관련 (선택사항)
  vapidKey?: string; // FCM Web Push용 VAPID 키
}

let app: FirebaseApp | null = null;
let database: Database | null = null;
let auth: Auth | null = null;
let messaging: Messaging | null = null;

// Firebase 초기화
export const initializeFirebase = async (config: FirebaseConfig): Promise<void> => {
  if (getApps().length === 0) {
    app = initializeApp(config);
    database = getDatabase(app);
    auth = getAuth(app);
    
    // FCM 초기화 (웹에서만 지원, 선택사항)
    if (Platform.OS === 'web') {
      try {
        if (typeof window !== 'undefined') {
          const messagingSupported = await isSupported();
          if (messagingSupported) {
            messaging = getMessaging(app);
          }
        }
      } catch (error) {
        // FCM 초기화 실패해도 앱은 정상 작동
        console.warn('FCM 초기화 실패 (무시됨):', error);
      }
    }
  } else {
    app = getApps()[0];
    database = getDatabase(app);
    auth = getAuth(app);
    
    if (Platform.OS === 'web') {
      try {
        if (typeof window !== 'undefined') {
          const messagingSupported = await isSupported();
          if (messagingSupported && !messaging) {
            messaging = getMessaging(app);
          }
        }
      } catch (error) {
        // FCM 초기화 실패해도 앱은 정상 작동
        console.warn('FCM 초기화 실패 (무시됨):', error);
      }
    }
  }
};

// Firebase 인스턴스 가져오기
export const getFirebaseDatabase = (): Database => {
  if (!database) {
    throw new Error('Firebase가 초기화되지 않았습니다. initializeFirebase를 먼저 호출하세요.');
  }
  return database;
};

export const getFirebaseAuth = (): Auth => {
  if (!auth) {
    throw new Error('Firebase가 초기화되지 않았습니다. initializeFirebase를 먼저 호출하세요.');
  }
  return auth;
};

export const getFirebaseMessaging = (): Messaging | null => {
  return messaging;
};

export default { initializeFirebase, getFirebaseDatabase, getFirebaseAuth, getFirebaseMessaging };

