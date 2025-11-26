import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { Colors, Spacing, FontSize } from '@constants';
import { createTournamentWithBracket } from '@services/tournamentService';
import type { RootStackParamList, Player } from '@types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CreateTournamentScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [tournamentName, setTournamentName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [players, setPlayers] = useState<string[]>([]);
  const [isCreating, setIsCreating] = useState(false);

  const handleAddPlayer = () => {
    if (playerName.trim()) {
      setPlayers([...players, playerName.trim()]);
      setPlayerName('');
    }
  };

  const handleRemovePlayer = (index: number) => {
    setPlayers(players.filter((_, i) => i !== index));
  };

  const handleCreateTournament = async () => {
    if (!tournamentName.trim()) {
      Alert.alert('오류', '토너먼트 이름을 입력해주세요.');
      return;
    }

    if (players.length < 2) {
      Alert.alert('오류', '최소 2명 이상의 참가자가 필요합니다.');
      return;
    }

    setIsCreating(true);
    try {
      // 플레이어 배열을 Player 타입으로 변환
      const playerList: Player[] = players.map((name, index) => ({
        id: `player_${index + 1}`,
        name,
        seed: index + 1,
      }));

      const tournamentId = await createTournamentWithBracket(tournamentName, playerList);
      
      Alert.alert('성공', '토너먼트가 생성되었습니다!', [
        {
          text: '확인',
          onPress: () => {
            navigation.navigate('TournamentDetail', { tournamentId });
          },
        },
      ]);
    } catch (error) {
      console.error('토너먼트 생성 오류:', error);
      Alert.alert('오류', '토너먼트 생성에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.label}>토너먼트 이름</Text>
        <TextInput
          style={styles.input}
          placeholder="토너먼트 이름을 입력하세요"
          value={tournamentName}
          onChangeText={setTournamentName}
          placeholderTextColor={Colors.textTertiary}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>참가자 추가</Text>
        <View style={styles.addPlayerContainer}>
          <TextInput
            style={[styles.input, styles.playerInput]}
            placeholder="참가자 이름"
            value={playerName}
            onChangeText={setPlayerName}
            placeholderTextColor={Colors.textTertiary}
            onSubmitEditing={handleAddPlayer}
          />
          <TouchableOpacity style={styles.addButton} onPress={handleAddPlayer} activeOpacity={0.7}>
            <Text style={styles.addButtonText}>추가</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.playersList}>
          {players.map((player, index) => (
            <View key={index} style={styles.playerItem}>
              <Text style={styles.playerName}>{player}</Text>
              <TouchableOpacity
                onPress={() => handleRemovePlayer(index)}
                style={styles.removeButton}
                activeOpacity={0.7}
              >
                <Text style={styles.removeButtonText}>×</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
        <Text style={styles.playerCount}>참가자: {players.length}명</Text>
      </View>

      <TouchableOpacity
        style={[styles.createButton, isCreating && styles.createButtonDisabled]}
        onPress={handleCreateTournament}
        activeOpacity={0.8}
        disabled={isCreating}
      >
        {isCreating ? (
          <ActivityIndicator color={Colors.textInverse} />
        ) : (
          <Text style={styles.createButtonText}>토너먼트 생성</Text>
        )}
      </TouchableOpacity>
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
  section: {
    marginBottom: Spacing.lg,
  },
  label: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.backgroundLight,
    borderRadius: 12,
    padding: Spacing.md,
    fontSize: FontSize.md,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  addPlayerContainer: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  playerInput: {
    flex: 1,
  },
  addButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.md,
    fontWeight: '600',
  },
  playersList: {
    marginBottom: Spacing.sm,
  },
  playerItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.backgroundLight,
    borderRadius: 8,
    padding: Spacing.md,
    marginBottom: Spacing.xs,
  },
  playerName: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  removeButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: Colors.error,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  playerCount: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    textAlign: 'right',
  },
  createButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
    ...(Platform.OS === 'web'
      ? {
          boxShadow: '0 4px 8px rgba(0, 0, 0, 0.3)',
        }
      : {
          shadowColor: Colors.shadow,
          shadowOffset: {
            width: 0,
            height: 4,
          },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 5,
        }),
  },
  createButtonText: {
    color: Colors.textInverse,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
});

export default CreateTournamentScreen;

