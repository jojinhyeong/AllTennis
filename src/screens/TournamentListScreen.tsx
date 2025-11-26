import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { subscribeToAllTournaments } from '@services/tournamentService';
import { Colors, Spacing, FontSize, Layout } from '@constants';
import type { RootStackParamList, Tournament } from '@types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const TournamentListScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [tournaments, setTournaments] = useState<Tournament[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAllTournaments((data) => {
      // 최신순 정렬
      const sortedData = [...data].sort((a, b) => {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
      setTournaments(sortedData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Firebase 리스너가 자동으로 업데이트하므로, 여기서는 UI 리프레시 효과만 줌
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  }, []);

  const renderItem = ({ item }: { item: Tournament }) => {
    const isCompleted = item.status === 'completed';
    const isActive = item.status === 'active';
    
    // 진행률 계산 (완료된 매치 / 전체 매치)
    const matches = Array.isArray(item.matches) ? item.matches : (item.matches ? Object.values(item.matches) : []);
    const totalMatches = matches.length;
    const completedMatches = matches.filter(m => m && m.winner).length;
    const progress = totalMatches > 0 ? (completedMatches / totalMatches) : 0;

    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => navigation.navigate('TournamentDetail', { tournamentId: item.id })}
        activeOpacity={0.9}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardHeaderLeft}>
            <Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text>
            <Text style={styles.cardDate}>
              {new Date(item.createdAt).toLocaleDateString()}
            </Text>
          </View>
          <View style={[
            styles.statusBadge,
            isCompleted ? styles.statusCompleted : (isActive ? styles.statusActive : styles.statusDraft)
          ]}>
            <Text style={[
              styles.statusText,
              isCompleted ? styles.statusTextCompleted : (isActive ? styles.statusTextActive : styles.statusTextDraft)
            ]}>
              {isCompleted ? '종료됨' : (isActive ? '진행중' : '준비중')}
            </Text>
          </View>
        </View>

        {item.description ? (
          <Text style={styles.cardDescription} numberOfLines={2}>
            {item.description}
          </Text>
        ) : null}

        <View style={styles.cardFooter}>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>참가자</Text>
              <Text style={styles.statValue}>{item.players.length}명</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={styles.statLabel}>진행률</Text>
              <Text style={styles.statValue}>{Math.round(progress * 100)}%</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={tournaments}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🎾</Text>
            <Text style={styles.emptyText}>아직 토너먼트가 없습니다</Text>
            <Text style={styles.emptySubText}>새로운 대회를 만들어보세요!</Text>
            <TouchableOpacity
              style={styles.createButton}
              onPress={() => navigation.navigate('CreateTournament')}
            >
              <Text style={styles.createButtonText}>토너먼트 만들기</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.radius.lg,
    marginBottom: Spacing.md,
    padding: Spacing.md,
    shadowColor: Colors.shadow,
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
    borderColor: Colors.border,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.05)',
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  cardHeaderLeft: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  cardTitle: {
    fontSize: FontSize.lg,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: 2,
  },
  cardDate: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: Layout.radius.round,
  },
  statusActive: {
    backgroundColor: '#DCFCE7', // Green-100
  },
  statusCompleted: {
    backgroundColor: '#F1F5F9', // Slate-100
  },
  statusDraft: {
    backgroundColor: '#FEF3C7', // Amber-100
  },
  statusText: {
    fontSize: FontSize.xs,
    fontWeight: '700',
  },
  statusTextActive: {
    color: '#166534', // Green-700
  },
  statusTextCompleted: {
    color: '#475569', // Slate-600
  },
  statusTextDraft: {
    color: '#B45309', // Amber-700
  },
  cardDescription: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
    lineHeight: 20,
  },
  cardFooter: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statLabel: {
    fontSize: FontSize.xs,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  statValue: {
    fontSize: FontSize.sm,
    color: Colors.text,
    fontWeight: '600',
  },
  statDivider: {
    width: 1,
    height: 12,
    backgroundColor: Colors.border,
    marginHorizontal: Spacing.md,
  },
  
  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: Spacing.section,
  },
  emptyEmoji: {
    fontSize: 64,
    marginBottom: Spacing.md,
    opacity: 0.8,
  },
  emptyText: {
    fontSize: FontSize.xl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  emptySubText: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
    marginBottom: Spacing.xl,
  },
  createButton: {
    backgroundColor: Colors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: Layout.radius.round,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  createButtonText: {
    color: Colors.textInverse,
    fontWeight: 'bold',
    fontSize: FontSize.base,
  },
});

export default TournamentListScreen;
