import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity, Modal, Share, Alert, Platform, Dimensions, TouchableWithoutFeedback } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import ConfettiCannon from 'react-native-confetti-cannon';
import { Colors, Spacing } from '@constants';
import { subscribeToTournament, updateMatch, deleteTournament } from '@services/tournamentService';
import type { Tournament, Match } from '@types';

// 디자인 상수 조정
const CARD_WIDTH = 180; // 카드 너비 약간 확대
const CARD_HEIGHT = 84; // 정보가 숨 쉬을 수 있도록 높이 확보
const COLUMN_WIDTH = 240;
const GAP_HEIGHT = 24;
const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

const TournamentDetailScreen: React.FC = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const { tournamentId } = route.params as { tournamentId: string };
  const [tournament, setTournament] = useState<Tournament | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Modal & Score State
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [scores, setScores] = useState<{ p1: number; p2: number }>({ p1: 0, p2: 0 });

  // Celebration State
  const [showCelebration, setShowCelebration] = useState(false);
  const [winnerName, setWinnerName] = useState('');

  useEffect(() => {
    const unsubscribe = subscribeToTournament(tournamentId, (tournamentData) => {
      console.log('[DetailScreen] Received tournament data:', tournamentData?.matches?.length);
      if (tournamentData?.matches) {
        // 디버깅: 첫 번째 매치의 점수 확인
        const firstMatch = Array.isArray(tournamentData.matches) ? tournamentData.matches[0] : Object.values(tournamentData.matches)[0];
        console.log('[DetailScreen] First match score:', firstMatch?.player1Score, firstMatch?.player2Score);
      }
      setTournament(tournamentData);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [tournamentId]);

  const rounds = useMemo(() => {
    if (!tournament || !tournament.matches) return {};
    
    const matches = Array.isArray(tournament.matches) 
      ? tournament.matches 
      : Object.values(tournament.matches);

    const grouped: Record<number, Match[]> = {};
    matches.forEach((match) => {
      if (!match || typeof match.round !== 'number') return;
      if (!grouped[match.round]) grouped[match.round] = [];
      grouped[match.round].push(match);
    });
    
    return grouped;
  }, [tournament]);

  const handleMatchPress = (match: Match) => {
    if (!match.player1 || !match.player2) return;
    
    setSelectedMatch(match);
    setScores({
      p1: match.player1Score || 0,
      p2: match.player2Score || 0,
    });
    setModalVisible(true);
  };

  const updateScore = (player: 'p1' | 'p2', increment: number) => {
    setScores(prev => ({
      ...prev,
      [player]: Math.max(0, prev[player] + increment)
    }));
  };

  const handleSaveMatch = async () => {
    if (!selectedMatch || !tournament) return;
    
    const winnerId = scores.p1 > scores.p2 ? selectedMatch.player1!.id : scores.p2 > scores.p1 ? selectedMatch.player2!.id : undefined;
    
    try {
      await updateMatch(tournament.id, selectedMatch.id, {
        player1Score: scores.p1,
        player2Score: scores.p2,
        winner: winnerId,
        status: winnerId ? 'completed' : 'pending'
      });
      setModalVisible(false);

      // 우승 축하 효과 (결승전이고 승자가 있을 때)
      if (selectedMatch.round === 1 && winnerId) {
        const winner = winnerId === selectedMatch.player1?.id ? selectedMatch.player1 : selectedMatch.player2;
        if (winner) {
          setWinnerName(winner.name);
          setShowCelebration(true);
          // 5초 후 자동 숨김
          setTimeout(() => setShowCelebration(false), 5000);
        }
      }

    } catch (error) {
      console.error(error);
    }
  };

  const handleShare = async () => {
    if (!tournament) return;
    try {
      await Share.share({
        message: `[${tournament.name}] 대진표\n참가자: ${tournament.players.length}명\n상태: ${tournament.status === 'active' ? '진행중' : '종료'}\n\n(앱에서 확인하세요)`,
      });
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = () => {
    if (Platform.OS === 'web') {
      const confirm = window.confirm('정말로 이 토너먼트를 삭제하시겠습니까?\n삭제된 데이터는 복구할 수 없습니다.');
      if (confirm) {
        deleteTournament(tournamentId)
          .then(() => navigation.goBack())
          .catch((error) => {
            console.error(error);
            alert('삭제 중 오류가 발생했습니다.');
          });
      }
    } else {
      Alert.alert(
        '토너먼트 삭제',
        '정말로 이 토너먼트를 삭제하시겠습니까?\n삭제된 데이터는 복구할 수 없습니다.',
        [
          {
            text: '취소',
            style: 'cancel',
          },
          {
            text: '삭제',
            style: 'destructive',
            onPress: async () => {
              try {
                await deleteTournament(tournamentId);
                navigation.goBack();
              } catch (error) {
                console.error(error);
                Alert.alert('오류', '삭제 중 문제가 발생했습니다.');
              }
            },
          },
        ]
      );
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  if (!tournament) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>토너먼트를 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const sortedRounds = Object.keys(rounds).map(Number).sort((a, b) => b - a);

  return (
    <View style={styles.container}>
      {/* Header */}
      <SafeAreaView style={styles.headerContainer} edges={['top']}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
             <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>{tournament.name}</Text>
            <Text style={styles.headerSubtitle}>
              {new Date(tournament.createdAt).toLocaleDateString()} • 참가자 {tournament.players.length}명
            </Text>
          </View>
          <View style={styles.headerRight}>
            <View style={[styles.statusBadge, tournament.status === 'active' ? styles.statusActive : styles.statusDraft]}>
              <Text style={[styles.statusText, tournament.status === 'active' ? styles.statusTextActive : styles.statusTextDraft]}>
                {tournament.status === 'active' ? '진행중' : '준비중'}
              </Text>
            </View>
            <TouchableOpacity onPress={handleShare} style={styles.iconButton} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="share-outline" size={22} color={Colors.text} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handleDelete} style={styles.iconButton} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Ionicons name="trash-outline" size={22} color={Colors.error} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.bodyContainer}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} horizontal showsHorizontalScrollIndicator={false}>
          <ScrollView contentContainerStyle={styles.bracketContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.treeContainer}>
              {sortedRounds.map((roundNum, columnIndex) => {
                const roundMatches = rounds[roundNum] || [];
                const matches = [...roundMatches].sort((a, b) => a.matchNumber - b.matchNumber);
                
                if (matches.length === 0) return null;

                // 라운드 명칭 계산 (2의 N승)
                let roundName = '';
                if (roundNum === 1) roundName = '결승';
                else if (roundNum === 2) roundName = '4강';
                else roundName = `${Math.pow(2, roundNum)}강`;

                // 대진표 위치 계산 (정확한 트리 구조를 위해 카드 높이 고려)
                // n라운드의 gap = (n-1라운드 gap * 2) + 카드높이
                let gap = GAP_HEIGHT;
                for (let i = 0; i < columnIndex; i++) {
                  gap = gap * 2 + CARD_HEIGHT;
                }
                
                // 첫 번째 매치의 시작 위치 = 이전 라운드 gap / 2 (대략적) + 보정값
                const marginTop = columnIndex === 0 ? 0 : (gap - GAP_HEIGHT) / 2;

                return (
                  <View key={roundNum} style={[styles.roundColumn, { width: COLUMN_WIDTH }]}>
                    <Text style={[styles.roundHeader, roundNum === 1 && styles.roundHeaderFinal]}>{roundName}</Text>
                    <View style={[styles.matchesColumn, { gap: gap, marginTop: marginTop }]}>
                      {matches.map((match, index) => (
                        <View key={match.id} style={styles.matchWrapper}>
                          <MatchCard 
                            match={match} 
                            onPress={() => handleMatchPress(match)} 
                          />
                          
                          {/* 연결선 */}
                          {roundNum !== 1 && (
                            <>
                              <View style={styles.connectorRight} />
                              {index % 2 === 0 && (
                                <View style={[
                                  styles.connectorVertical, 
                                  { 
                                    height: gap + CARD_HEIGHT,
                                    top: CARD_HEIGHT / 2, 
                                  }
                                ]}>
                                  <View style={styles.connectorCornerTop} />
                                  <View style={styles.connectorCornerBottom} />
                                  <View style={styles.connectorHorizontalMiddle} />
                                </View>
                              )}
                            </>
                          )}
                        </View>
                      ))}
                    </View>
                  </View>
                );
              })}
            </View>
          </ScrollView>
        </ScrollView>
      </View>

      {/* Score Input Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setModalVisible(false)}>
          <TouchableWithoutFeedback>
            <View style={styles.modalContent}>
              <View style={styles.modalHeaderRow}>
                <Text style={styles.modalTitle}>경기 점수 입력</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Text style={styles.modalCloseText}>닫기</Text>
                </TouchableOpacity>
              </View>

              {selectedMatch && (
                <View style={styles.scoreBoard}>
                  <View style={styles.playerRow}>
                    <Text style={styles.modalPlayerName} numberOfLines={1}>{selectedMatch.player1?.name}</Text>
                    <View style={styles.stepperContainer}>
                      <TouchableOpacity style={styles.stepperBtn} onPress={() => updateScore('p1', -1)}>
                        <Text style={styles.stepperBtnText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.modalScoreValue}>{scores.p1}</Text>
                      <TouchableOpacity style={[styles.stepperBtn, styles.stepperBtnPlus]} onPress={() => updateScore('p1', 1)}>
                        <Text style={[styles.stepperBtnText, styles.stepperBtnTextPlus]}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  <View style={styles.modalDivider} />

                  <View style={styles.playerRow}>
                    <Text style={styles.modalPlayerName} numberOfLines={1}>{selectedMatch.player2?.name}</Text>
                    <View style={styles.stepperContainer}>
                      <TouchableOpacity style={styles.stepperBtn} onPress={() => updateScore('p2', -1)}>
                        <Text style={styles.stepperBtnText}>-</Text>
                      </TouchableOpacity>
                      <Text style={styles.modalScoreValue}>{scores.p2}</Text>
                      <TouchableOpacity style={[styles.stepperBtn, styles.stepperBtnPlus]} onPress={() => updateScore('p2', 1)}>
                        <Text style={[styles.stepperBtnText, styles.stepperBtnTextPlus]}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              )}

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveMatch}>
                <Text style={styles.saveBtnText}>결과 저장</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>

      {/* Winner Celebration Overlay */}
      {showCelebration && (
        <View style={styles.celebrationOverlay} pointerEvents="none">
          <ConfettiCannon 
            count={200} 
            origin={{x: SCREEN_WIDTH / 2, y: -10}} 
            fallSpeed={3000}
            fadeOut={true}
          />
          <View style={styles.celebrationTextContainer}>
            <Text style={styles.celebrationTitle}>🏆 우승 축하합니다! 🏆</Text>
            <Text style={styles.celebrationName}>{winnerName}</Text>
          </View>
        </View>
      )}
    </View>
  );
};

const MatchCard = ({ match, onPress }: { match: Match; onPress: () => void }) => {
  const p1 = match.player1;
  const p2 = match.player2;
  const p1Won = match.winner === p1?.id;
  const p2Won = match.winner === p2?.id;
  const isPending = !p1 || !p2;

  return (
    <TouchableOpacity 
      style={[styles.card, isPending && styles.cardPending]} 
      onPress={onPress}
      activeOpacity={0.9}
      disabled={isPending}
    >
      {/* Player 1 */}
      <View style={[styles.cardRow, p1Won && styles.rowWinner]}>
        <View style={[styles.teamColorBar, p1Won ? styles.barWinner : styles.barNormal]} />
        <Text style={[styles.cardName, p1Won && styles.nameWinner]} numberOfLines={1}>
          {p1 ? p1.name : '대기중'}
        </Text>
        <View style={[styles.scoreBox, p1Won && styles.scoreBoxWinner]}>
          <Text style={[styles.cardScore, p1Won && styles.scoreWinner]}>
            {match.player1Score ?? 0}
          </Text>
        </View>
      </View>
      
      <View style={styles.cardDivider} />

      {/* Player 2 */}
      <View style={[styles.cardRow, p2Won && styles.rowWinner]}>
        <View style={[styles.teamColorBar, p2Won ? styles.barWinner : styles.barNormal]} />
        <Text style={[styles.cardName, p2Won && styles.nameWinner]} numberOfLines={1}>
          {p2 ? p2.name : '대기중'}
        </Text>
        <View style={[styles.scoreBox, p2Won && styles.scoreBoxWinner]}>
          <Text style={[styles.cardScore, p2Won && styles.scoreWinner]}>
            {match.player2Score ?? 0}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    color: Colors.textSecondary,
  },
  
  // Header Style
  headerContainer: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: Spacing.sm,
  },
  headerContent: {
    paddingHorizontal: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: Spacing.xs,
  },
  backButton: {
    padding: 8,
    marginRight: 4,
  },
  headerTexts: {
    flex: 1,
    paddingHorizontal: Spacing.sm,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  headerSubtitle: {
    fontSize: 11,
    color: Colors.textTertiary,
    fontWeight: '500',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8, // 버튼 사이 간격 조정
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusActive: { backgroundColor: '#DCFCE7' },
  statusDraft: { backgroundColor: '#F1F5F9' },
  statusText: { fontSize: 10, fontWeight: '700' },
  statusTextActive: { color: '#166534' },
  statusTextDraft: { color: '#64748B' },
  iconButton: {
    padding: 4,
  },

  // Body
  bodyContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingTop: 40,
    paddingBottom: 60,
  },
  bracketContainer: {
    flexDirection: 'row',
  },
  treeContainer: {
    flexDirection: 'row',
  },
  roundColumn: {
    alignItems: 'center',
    marginRight: 0, 
  },
  roundHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#64748B',
    marginBottom: Spacing.md,
    letterSpacing: 0.5,
  },
  roundHeaderFinal: {
    color: Colors.primary,
    fontWeight: '900',
  },
  matchesColumn: {
    flexDirection: 'column',
    justifyContent: 'center',
  },
  matchWrapper: {
    position: 'relative',
    justifyContent: 'center',
  },

  // Connectors (Stronger)
  connectorRight: {
    position: 'absolute',
    right: -30, // 더 길게
    top: '50%',
    width: 30,
    height: 2, // 더 굵게
    backgroundColor: '#94A3B8', // 더 진한 색
    zIndex: -1,
  },
  connectorVertical: {
    position: 'absolute',
    right: -30,
    width: 2, // 더 굵게
    backgroundColor: '#94A3B8',
    zIndex: -1,
  },
  connectorCornerTop: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 12,
    height: 12,
    borderTopWidth: 2, // 더 굵게
    borderRightWidth: 2,
    borderColor: '#94A3B8',
    borderTopRightRadius: 8,
  },
  connectorCornerBottom: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderColor: '#94A3B8',
    borderBottomRightRadius: 8,
  },
  connectorHorizontalMiddle: {
    position: 'absolute',
    top: '50%',
    right: -30,
    width: 30,
    height: 2,
    backgroundColor: '#94A3B8',
  },

  // Match Card (Professional Style)
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardPending: {
    backgroundColor: '#F8FAFC', // 대기 중일 때 약간 어둡게
    borderColor: '#E2E8F0',
    opacity: 0.8,
  },
  cardRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 12,
  },
  rowWinner: {
    backgroundColor: '#F0FDF4', // 승자 배경 연한 초록
  },
  teamColorBar: {
    width: 4,
    height: '100%',
    marginRight: 10,
  },
  barNormal: {
    backgroundColor: '#CBD5E1', // 기본 회색
  },
  barWinner: {
    backgroundColor: '#166534', // 승자 진한 초록
  },
  cardName: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: '#334155',
  },
  nameWinner: {
    fontWeight: '800',
    color: '#0F172A', // 승자 이름 진하게
  },
  scoreBox: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    backgroundColor: '#F1F5F9',
  },
  scoreBoxWinner: {
    backgroundColor: '#DCFCE7', // 승자 점수 박스 배경
  },
  cardScore: {
    fontSize: 13,
    fontWeight: '600',
    color: '#94A3B8',
  },
  scoreWinner: {
    color: '#15803D', // 승자 점수 텍스트
    fontWeight: '800',
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
    marginLeft: 4, // 컬러바 제외하고 줄 긋기
  },

  // Modal (Same as previous but keeping consistent)
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 10,
  },
  modalHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.text,
  },
  modalCloseText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  scoreBoard: {
    gap: 16,
    marginBottom: 24,
  },
  playerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modalPlayerName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  stepperContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stepperBtn: {
    width: 36, // 버튼 크기 증가
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stepperBtnPlus: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepperBtnText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#64748B',
    lineHeight: 24,
  },
  stepperBtnTextPlus: {
    color: '#FFFFFF',
  },
  modalScoreValue: {
    fontSize: 24, // 점수 폰트 증가
    fontWeight: '800',
    color: Colors.text,
    minWidth: 30,
    textAlign: 'center',
  },
  modalDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
  },
  saveBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  saveBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Celebration
  celebrationOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  celebrationTextContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 32,
    paddingVertical: 24,
    borderRadius: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
    marginTop: 100, // Confetti 아래쪽에 배치
  },
  celebrationTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: Colors.primary,
    marginBottom: 8,
  },
  celebrationName: {
    fontSize: 32,
    fontWeight: '900',
    color: Colors.text,
  },
});

export default TournamentDetailScreen;
