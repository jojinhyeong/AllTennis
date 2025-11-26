import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

import AppNavigator from '@navigation/AppNavigator';
import ErrorBoundary from '@components/ErrorBoundary';
import { Colors, Spacing } from '@constants';
import { initFirebase } from './src/config/firebaseConfig';

// 전역 에러 핸들러 설정
if (typeof ErrorUtils !== 'undefined') {
  const originalHandler = ErrorUtils.getGlobalHandler();
  ErrorUtils.setGlobalHandler((error: Error, isFatal?: boolean) => {
    console.error('=== Global Error Handler ===');
    console.error('Error:', error);
    console.error('Error Name:', error.name);
    console.error('Error Message:', error.message);
    console.error('Error Stack:', error.stack);
    console.error('Is Fatal:', isFatal);
    console.error('============================');

    // 원래 핸들러도 호출
    if (originalHandler) {
      originalHandler(error, isFatal);
    }
  });
}

export default function App(): React.JSX.Element {
  const [isInitializing, setIsInitializing] = useState(true);
  const [initError, setInitError] = useState<Error | null>(null);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Firebase 초기화 (동적 import 대신 직접 import 사용)
        try {
          await initFirebase();
          console.log('Firebase 초기화 완료');
        } catch (firebaseError) {
          console.warn('Firebase 초기화 실패 (앱은 계속 실행됩니다):', firebaseError);
          // Firebase 초기화 실패해도 앱은 계속 실행
        }
      } catch (error) {
        console.error('앱 초기화 중 오류:', error);
        setInitError(error instanceof Error ? error : new Error('알 수 없는 오류'));
      } finally {
        setIsInitializing(false);
      }
    };

    // 초기화 시작
    initializeApp();
  }, []);

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>앱을 초기화하는 중...</Text>
      </View>
    );
  }

  if (initError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>앱 초기화 오류</Text>
        <Text style={styles.errorSubtext}>{initError.message}</Text>
      </View>
    );
  }

  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppNavigator />
        <StatusBar />
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: Spacing.md,
    fontSize: 16,
    color: Colors.textSecondary,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.lg,
  },
  errorText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.error,
    marginBottom: Spacing.sm,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
