import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing, FontSize, Layout } from '@constants';
import type { RootStackParamList } from '@types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSubtitle}>Welcome Back</Text>
            <Text style={styles.headerTitle}>Tennis Mate</Text>
          </View>
          <View style={styles.profileButton}>
            <Text style={styles.profileIcon}>🎾</Text>
          </View>
        </View>

        {/* Main Action Card */}
        <TouchableOpacity
          style={styles.heroCard}
          onPress={() => navigation.navigate('CreateTournament')}
          activeOpacity={0.9}
        >
          <View style={styles.heroContent}>
            <Text style={styles.heroLabel}>NEW TOURNAMENT</Text>
            <Text style={styles.heroTitle}>새로운 대회 시작하기</Text>
            <Text style={styles.heroDescription}>
              친구들과의 경기를 기록하고{'\n'}승자를 가려보세요.
            </Text>
            <View style={styles.heroButton}>
              <Text style={styles.heroButtonText}>시작하기</Text>
            </View>
          </View>
          <View style={styles.heroImageContainer}>
            <Text style={styles.heroEmoji}>🏆</Text>
          </View>
        </TouchableOpacity>

        {/* Secondary Actions Grid */}
        <Text style={styles.sectionTitle}>메뉴</Text>
        <View style={styles.gridContainer}>
          <TouchableOpacity
            style={styles.gridCard}
            onPress={() => navigation.navigate('TournamentList')}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#E3F2FD' }]}>
              <Text style={styles.cardEmoji}>📋</Text>
            </View>
            <Text style={styles.cardTitle}>대회 목록</Text>
            <Text style={styles.cardCount}>진행중인 경기 확인</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.gridCard}
            onPress={() => navigation.navigate('GroupManagement')}
            activeOpacity={0.8}
          >
            <View style={[styles.iconCircle, { backgroundColor: '#ECFDF5' }]}>
              <Text style={styles.cardEmoji}>👥</Text>
            </View>
            <Text style={styles.cardTitle}>그룹 관리</Text>
            <Text style={styles.cardCount}>멤버 등록 및 관리</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.gridCard, styles.fullWidthCard]}
            onPress={() => {}} // 나중에 기능 추가
            activeOpacity={0.8}
          >
            <View style={styles.cardContentRow}>
              <View style={[styles.iconCircle, { backgroundColor: '#F3E5F5', marginBottom: 0, marginRight: 12 }]}>
                <Text style={styles.cardEmoji}>📊</Text>
              </View>
              <View>
                <Text style={styles.cardTitle}>나의 통계</Text>
                <Text style={styles.cardCount}>승률 분석 (준비중)</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* Recent Activity Section (Placeholder) */}
        <View style={styles.recentSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>최근 활동</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllText}>전체보기</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>아직 기록된 활동이 없습니다.</Text>
            <Text style={styles.emptyStateSubText}>첫 번째 토너먼트를 생성해보세요!</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg, // xl -> lg로 축소
    marginTop: Spacing.xs, // sm -> xs로 축소
  },
  headerSubtitle: {
    fontSize: FontSize.xs, // sm -> xs로 축소
    color: Colors.textSecondary,
    fontWeight: '600',
    marginBottom: 0, // 2 -> 0
    letterSpacing: 0.5,
  },
  headerTitle: {
    fontSize: FontSize.xl, // xxl -> xl로 축소
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  profileButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 4px 8px rgba(15, 23, 42, 0.08)',
    }),
  },
  profileIcon: {
    fontSize: 20,
  },

  // Hero Card
  heroCard: {
    backgroundColor: Colors.primary,
    borderRadius: Layout.radius.xl,
    padding: Spacing.xl,
    marginBottom: Spacing.xl,
    flexDirection: 'row',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 10px 20px rgba(26, 93, 58, 0.3)',
    }),
    height: 200,
  },
  heroContent: {
    flex: 1,
    zIndex: 2,
    justifyContent: 'center',
  },
  heroLabel: {
    color: Colors.accent,
    fontSize: FontSize.xs,
    fontWeight: 'bold',
    marginBottom: Spacing.xs,
    letterSpacing: 1,
  },
  heroTitle: {
    color: Colors.textInverse,
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    marginBottom: Spacing.sm,
    lineHeight: 30,
  },
  heroDescription: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: FontSize.sm,
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  heroButton: {
    backgroundColor: Colors.accent,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: Layout.radius.round,
    alignSelf: 'flex-start',
  },
  heroButtonText: {
    color: Colors.primaryDark,
    fontWeight: '700',
    fontSize: FontSize.sm,
  },
  heroImageContainer: {
    position: 'absolute',
    right: -20,
    bottom: -20,
    width: 180,
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.9,
    zIndex: 1,
  },
  heroEmoji: {
    fontSize: 120,
  },

  // Grid
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  gridContainer: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
    flexWrap: 'wrap',
  },
  gridCard: {
    width: '47%', // 2열 배치 (gap 고려)
    backgroundColor: Colors.surface,
    padding: Spacing.md,
    borderRadius: Layout.radius.lg,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
    }),
  },
  fullWidthCard: {
    width: '100%',
  },
  cardContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconCircle: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  cardEmoji: {
    fontSize: 24,
  },
  cardTitle: {
    fontSize: FontSize.base,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 4,
  },
  cardCount: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },

  // Recent Section
  recentSection: {
    marginBottom: Spacing.lg,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  seeAllText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: FontSize.sm,
  },
  emptyState: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.radius.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
  },
  emptyStateText: {
    color: Colors.textSecondary,
    fontSize: FontSize.base,
    fontWeight: '500',
    marginBottom: 4,
  },
  emptyStateSubText: {
    color: Colors.textTertiary,
    fontSize: FontSize.sm,
  },
});

export default HomeScreen;
