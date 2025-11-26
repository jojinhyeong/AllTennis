import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

import AppNavigator from '@navigation/AppNavigator';
import { Colors, Spacing } from '@constants';

export default function App(): React.JSX.Element {
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Firebase 초기화를 동적으로 로드 (선택사항)
        try {
          const firebaseModule = await import('./src/config/firebaseConfig');
          if (firebaseModule && firebaseModule.initFirebase) {
            await firebaseModule.initFirebase();
            console.log('Firebase 초기화 완료');
          }
        } catch (firebaseError) {
          console.warn('Firebase 초기화 실패 (앱은 계속 실행됩니다):', firebaseError);
        }
      } catch (error) {
        console.warn('앱 초기화 중 오류 (무시됨):', error);
      } finally {
        setIsInitializing(false);
      }
    };

    // 약간의 지연을 두어 앱이 먼저 렌더링되도록
    setTimeout(() => {
      initializeApp();
    }, 100);
  }, []);

  if (isInitializing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>앱을 초기화하는 중...</Text>
      </View>
    );
  }


  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppNavigator />
      <StatusBar style="auto" />
    </GestureHandlerRootView>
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
