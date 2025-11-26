import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 알림 핸들러 설정
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// 알림 토큰 저장 키
const EXPO_PUSH_TOKEN_KEY = 'expoPushToken';

/**
 * 푸시 알림 권한 요청 및 토큰 가져오기
 */
export const registerForPushNotificationsAsync = async (): Promise<string | null> => {
  let token: string | null = null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#FF231F7C',
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('푸시 알림 권한이 거부되었습니다.');
      return null;
    }

    try {
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PROJECT_ID || 'your-project-id', // app.json의 expo.extra.eas.projectId
      });
      token = tokenData.data;
      
      // 토큰 저장
      await AsyncStorage.setItem(EXPO_PUSH_TOKEN_KEY, token);
      console.log('푸시 알림 토큰:', token);
    } catch (error) {
      console.error('푸시 알림 토큰 가져오기 실패:', error);
    }
  } else {
    console.log('실제 기기에서만 푸시 알림을 사용할 수 있습니다.');
  }

  return token;
};

/**
 * 저장된 푸시 알림 토큰 가져오기
 */
export const getStoredPushToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(EXPO_PUSH_TOKEN_KEY);
  } catch (error) {
    console.error('저장된 토큰 가져오기 실패:', error);
    return null;
  }
};

/**
 * 알림 수신 리스너 설정
 */
export const setupNotificationListeners = (
  onNotificationReceived?: (notification: Notifications.Notification) => void,
  onNotificationTapped?: (response: Notifications.NotificationResponse) => void
): (() => void) => {
  // 포그라운드에서 알림 수신
  const receivedListener = Notifications.addNotificationReceivedListener((notification) => {
    console.log('알림 수신:', notification);
    if (onNotificationReceived) {
      onNotificationReceived(notification);
    }
  });

  // 알림 탭 처리
  const responseListener = Notifications.addNotificationResponseReceivedListener((response) => {
    console.log('알림 탭:', response);
    if (onNotificationTapped) {
      onNotificationTapped(response);
    }
  });

  // 리스너 정리 함수 반환
  return () => {
    receivedListener.remove();
    responseListener.remove();
  };
};

/**
 * 로컬 알림 보내기
 */
export const sendLocalNotification = async (
  title: string,
  body: string,
  data?: Record<string, any>
): Promise<void> => {
  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      data: data || {},
      sound: true,
    },
    trigger: null, // 즉시 발송
  });
};

export default {
  registerForPushNotificationsAsync,
  getStoredPushToken,
  setupNotificationListeners,
  sendLocalNotification,
};

