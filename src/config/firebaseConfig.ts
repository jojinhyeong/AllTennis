import { initializeFirebase } from '@services/firebase';
import type { FirebaseConfig } from '@services/firebase';

// Firebase 설정
// 환경 변수에서 가져오거나 직접 입력
const firebaseConfig: FirebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || 'your_api_key',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || 'your_project_id.firebaseapp.com',
  databaseURL: process.env.EXPO_PUBLIC_FIREBASE_DATABASE_URL || 'https://your_project_id-default-rtdb.firebaseio.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || 'your_project_id',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET || 'your_project_id.appspot.com',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || 'your_messaging_sender_id',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || 'your_app_id',
};

// Firebase 초기화
export const initFirebase = async (): Promise<void> => {
  try {
    // 환경 변수 확인
    const apiKey = process.env.EXPO_PUBLIC_FIREBASE_API_KEY;
    if (!apiKey || apiKey === 'your_api_key') {
      console.warn('Firebase API Key가 설정되지 않았습니다. 환경 변수를 확인하세요.');
      return; // 초기화하지 않고 반환
    }

    // Firebase 설정이 모두 기본값인지 확인
    if (
      firebaseConfig.apiKey === 'your_api_key' ||
      firebaseConfig.projectId === 'your_project_id'
    ) {
      console.warn('Firebase 설정이 완료되지 않았습니다. .env 파일을 확인하세요.');
      return;
    }
    
    // Firebase 초기화 시도
    try {
      await initializeFirebase(firebaseConfig);
      console.log('Firebase 초기화 완료');
    } catch (firebaseError) {
      console.error('Firebase 초기화 중 오류:', firebaseError);
      // Firebase 초기화 실패해도 앱은 계속 실행
    }
  } catch (error) {
    console.error('Firebase 설정 로드 실패:', error);
    // 개발 환경에서는 에러를 throw하지 않고 경고만 표시
    console.warn('개발 모드: Firebase 초기화 실패했지만 앱은 계속 실행됩니다.');
  }
};

export default firebaseConfig;

