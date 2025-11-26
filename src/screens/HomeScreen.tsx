import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Colors, Spacing, FontSize } from '@constants';
import type { RootStackParamList } from '@types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.title}>테니스 토너먼트</Text>
        <Text style={styles.subtitle}>대진표를 관리하고 경기를 추적하세요</Text>
      </View>

      <View style={styles.cardContainer}>
        <TouchableOpacity
          style={[styles.card, styles.primaryCard]}
          onPress={() => navigation.navigate('CreateTournament')}
          activeOpacity={0.8}
        >
          <Text style={styles.cardIcon}>🎾</Text>
          <Text style={styles.cardTitle}>새 토너먼트</Text>
          <Text style={styles.cardDescription}>토너먼트를 생성하고 시작하세요</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, styles.secondaryCard]}
          onPress={() => navigation.navigate('TournamentList')}
          activeOpacity={0.8}
        >
          <Text style={styles.cardIcon}>📋</Text>
          <Text style={styles.cardTitle}>토너먼트 목록</Text>
          <Text style={styles.cardDescription}>진행 중인 토너먼트를 확인하세요</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.infoSection}>
        <Text style={styles.infoTitle}>주요 기능</Text>
        <View style={styles.featureList}>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>실시간 대진표 관리</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>경기 결과 기록</Text>
          </View>
          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>✓</Text>
            <Text style={styles.featureText}>자동 대진표 생성</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.xl,
    alignItems: 'center',
  },
  title: {
    fontSize: FontSize.xxxl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  cardContainer: {
    marginBottom: Spacing.xl,
  },
  card: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: 16,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        }
      : {
          shadowColor: Colors.shadow,
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 4,
        }),
  },
  primaryCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  secondaryCard: {
    borderLeftWidth: 4,
    borderLeftColor: Colors.secondary,
  },
  cardIcon: {
    fontSize: 48,
    marginBottom: Spacing.sm,
  },
  cardTitle: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  cardDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  infoSection: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: 16,
    padding: Spacing.lg,
    marginTop: Spacing.md,
  },
  infoTitle: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  featureList: {
    gap: Spacing.sm,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: FontSize.md,
    color: Colors.primary,
    marginRight: Spacing.sm,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
});

export default HomeScreen;

