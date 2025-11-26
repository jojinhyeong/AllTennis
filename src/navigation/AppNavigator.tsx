import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator, type NativeStackNavigationOptions } from '@react-navigation/native-stack';

import HomeScreen from '@screens/HomeScreen';
import TournamentListScreen from '@screens/TournamentListScreen';
import TournamentDetailScreen from '@screens/TournamentDetailScreen';
import CreateTournamentScreen from '@screens/CreateTournamentScreen';
import GroupManagementScreen from '@screens/GroupManagementScreen';

import type { RootStackParamList } from '@types';

const { Navigator, Screen } = createNativeStackNavigator<RootStackParamList>();

import { Colors, FontSize } from '@constants';

const defaultScreenOptions: NativeStackNavigationOptions = {
  headerShown: false, // 기본적으로 헤더 숨김
  headerStyle: {
    backgroundColor: Colors.background,
  },
  headerTitleStyle: {
    fontWeight: 'bold',
    fontSize: FontSize.lg,
    color: Colors.text,
  },
  headerTitle: '', // 헤더 제목 숨김 (화살표만 표시)
  headerBackTitleVisible: false, // 뒤로 가기 텍스트 숨김 (iOS)
  headerBackTitle: '', // 뒤로 가기 텍스트 빈 문자열로 설정 (확실하게 제거)
  headerShadowVisible: false,
  headerTintColor: Colors.primary,
  contentStyle: {
    backgroundColor: Colors.background,
  },
  gestureEnabled: true,
};

const AppNavigator: React.FC = () => {
  return (
    <NavigationContainer>
      <Navigator initialRouteName="Home" screenOptions={defaultScreenOptions}>
        <Screen
          name="Home"
          component={HomeScreen}
          options={{ headerShown: false }} // 홈은 헤더 없음
        />
        <Screen
          name="TournamentList"
          component={TournamentListScreen}
          options={{ title: '토너먼트 목록', headerShown: true }} // 목록은 헤더 있음
        />
        <Screen
          name="TournamentDetail"
          component={TournamentDetailScreen}
          options={{ headerShown: false }} // 커스텀 헤더 사용을 위해 기본 헤더 숨김
        />
          <Screen
            name="CreateTournament"
            component={CreateTournamentScreen}
            options={{ title: '토너먼트 생성', headerShown: true }} // 생성은 헤더 있음
          />
          <Screen
            name="GroupManagement"
            component={GroupManagementScreen}
            options={{ headerShown: false }}
          />
        </Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;

