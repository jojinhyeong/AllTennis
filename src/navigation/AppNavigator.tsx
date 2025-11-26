import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from '@screens/HomeScreen';
import TournamentListScreen from '@screens/TournamentListScreen';
import TournamentDetailScreen from '@screens/TournamentDetailScreen';
import CreateTournamentScreen from '@screens/CreateTournamentScreen';

import type { RootStackParamList } from '@types';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  // 웹에서 접근성 경고를 줄이기 위한 핸들러
  const handleNavigationReady = () => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      // 화면 전환 시 포커스 관리
      const handleFocus = () => {
        // 현재 활성 요소가 aria-hidden 부모 내에 있는지 확인
        const activeElement = document.activeElement;
        if (activeElement) {
          const hiddenParent = activeElement.closest('[aria-hidden="true"]');
          if (hiddenParent) {
            // 포커스를 제거하여 경고 방지
            (activeElement as HTMLElement).blur();
          }
        }
      };

      // 짧은 지연 후 포커스 확인
      setTimeout(handleFocus, 100);
    }
  };

  return (
    <NavigationContainer onReady={handleNavigationReady}>
      <Stack.Navigator
        initialRouteName="Home"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#00C853',
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            // 웹에서 pointerEvents 경고를 줄이기 위한 스타일
          },
        }}
      >
        <Stack.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: 'Tennis App' }}
        />
        <Stack.Screen
          name="TournamentList"
          component={TournamentListScreen}
          options={{ title: '토너먼트 목록' }}
        />
        <Stack.Screen
          name="TournamentDetail"
          component={TournamentDetailScreen}
          options={{ title: '토너먼트 상세' }}
        />
        <Stack.Screen
          name="CreateTournament"
          component={CreateTournamentScreen}
          options={{ title: '토너먼트 생성' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

