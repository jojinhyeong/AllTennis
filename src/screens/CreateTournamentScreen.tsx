import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, KeyboardAvoidingView, Platform, Modal, FlatList } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';

import { createTournamentWithBracket } from '@services/tournamentService';
import { subscribeToMembers } from '@services/groupService';
import { Colors, Spacing, FontSize, Layout } from '@constants';
import type { RootStackParamList, Player } from '@types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const CreateTournamentScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [players, setPlayers] = useState<Player[]>([
    { id: '1', name: '' },
    { id: '2', name: '' },
    { id: '3', name: '' },
    { id: '4', name: '' },
  ]);
  const [loading, setLoading] = useState(false);

  // Group Selection State
  const [modalVisible, setModalVisible] = useState(false);
  const [groupMembers, setGroupMembers] = useState<Player[]>([]);
  const [selectedMemberIds, setSelectedMemberIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const unsubscribe = subscribeToMembers((data) => setGroupMembers(data));
    return () => unsubscribe();
  }, []);

  const addPlayer = () => {
    const maxId = players.length > 0 
      ? Math.max(...players.map(p => parseInt(p.id))) 
      : 0;
    const newId = (maxId + 1).toString();
    setPlayers([...players, { id: newId, name: '' }]);
  };

  const updatePlayerName = (id: string, text: string) => {
    const newPlayers = players.map((player) =>
      player.id === id ? { ...player, name: text } : player
    );
    setPlayers(newPlayers);
  };

  const removePlayer = (id: string) => {
    if (players.length <= 4) {
      Alert.alert('알림', '최소 4명의 참가자가 필요합니다.');
      return;
    }
    const newPlayers = players.filter((player) => player.id !== id);
    setPlayers(newPlayers);
  };

  // Group Logic
  const toggleMemberSelection = (id: string) => {
    const newSet = new Set(selectedMemberIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      newSet.add(id);
    }
    setSelectedMemberIds(newSet);
  };

  const handleImportMembers = () => {
    const selected = groupMembers.filter(m => selectedMemberIds.has(m.id));
    
    // 기존 빈 칸에 먼저 채우기
    let currentPlayers = [...players];
    let selectedIdx = 0;

    // 빈 이름이 있는 슬롯 채우기
    currentPlayers = currentPlayers.map(p => {
      if (!p.name && selectedIdx < selected.length) {
        return { ...p, name: selected[selectedIdx++].name };
      }
      return p;
    });

    // 남은 선택된 멤버들 추가
    while (selectedIdx < selected.length) {
      const maxId = currentPlayers.length > 0 
        ? Math.max(...currentPlayers.map(p => parseInt(p.id))) 
        : 0;
      const newId = (maxId + 1).toString();
      currentPlayers.push({ id: newId, name: selected[selectedIdx++].name });
    }

    setPlayers(currentPlayers);
    setModalVisible(false);
    setSelectedMemberIds(new Set());
  };

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('알림', '토너먼트 이름을 입력해주세요.');
      return;
    }

    const validPlayers = players.filter((p) => p.name.trim() !== '');
    if (validPlayers.length < 4) {
      Alert.alert('오류', '최소 4명의 참가자 이름을 입력해주세요.');
      return;
    }

    setLoading(true);
    try {
      const tournamentId = await createTournamentWithBracket(name, validPlayers, description);
      navigation.replace('TournamentDetail', { tournamentId });
    } catch (error) {
      console.error(error);
      Alert.alert('오류', '토너먼트 생성 중 문제가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.headerSection}>
            <Text style={styles.pageTitle}>새 토너먼트</Text>
            <Text style={styles.pageSubtitle}>기본 정보를 입력하고 대진표를 만드세요</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>토너먼트 이름</Text>
            <TextInput
              style={styles.input}
              placeholder="예: 2024 봄 시즌 챔피언십"
              placeholderTextColor={Colors.textTertiary}
              value={name}
              onChangeText={setName}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>설명 (선택)</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="대회에 대한 간단한 설명을 적어주세요"
              placeholderTextColor={Colors.textTertiary}
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.label}>참가자 명단 ({players.length}명)</Text>
              <View style={styles.headerButtons}>
                <TouchableOpacity onPress={() => setModalVisible(true)} style={styles.importButton}>
                  <Ionicons name="people-outline" size={16} color={Colors.primary} />
                  <Text style={styles.importButtonText}>그룹 불러오기</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={addPlayer} style={styles.addButtonSmall}>
                  <Text style={styles.addButtonTextSmall}>+ 추가</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <View style={styles.playerList}>
              {players.map((player, index) => (
                <View key={player.id} style={styles.playerRow}>
                  <View style={styles.playerIndex}>
                    <Text style={styles.playerIndexText}>{index + 1}</Text>
                  </View>
                  <TextInput
                    style={styles.playerInput}
                    placeholder={`참가자 ${index + 1}`}
                    placeholderTextColor={Colors.textTertiary}
                    value={player.name}
                    onChangeText={(text) => updatePlayerName(player.id, text)}
                  />
                  {players.length > 4 && (
                    <TouchableOpacity
                      onPress={() => removePlayer(player.id)}
                      style={styles.removeButton}
                    >
                      <Text style={styles.removeButtonText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          </View>

          <View style={styles.footerSpacing} />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.createButton, loading && styles.disabledButton]}
            onPress={handleCreate}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color={Colors.primaryDark} />
            ) : (
              <Text style={styles.createButtonText}>토너먼트 생성하기</Text>
            )}
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      {/* Group Selection Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>그룹 멤버 선택</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={Colors.text} />
              </TouchableOpacity>
            </View>
            
            <FlatList
              data={groupMembers}
              keyExtractor={(item) => item.id}
              style={styles.memberList}
              renderItem={({ item }) => {
                // 이미 명단에 있는 이름인지 확인 (공백 제외)
                const isAlreadyAdded = players.some(p => p.name.trim() === item.name.trim());
                const isSelected = selectedMemberIds.has(item.id);
                
                return (
                  <TouchableOpacity 
                    style={[
                      styles.memberItem, 
                      isSelected && styles.memberItemSelected,
                      isAlreadyAdded && styles.memberItemDisabled
                    ]}
                    onPress={() => toggleMemberSelection(item.id)}
                    disabled={isAlreadyAdded}
                  >
                    <View style={styles.memberNameRow}>
                      <Text style={[
                        styles.memberName, 
                        isSelected && styles.memberNameSelected,
                        isAlreadyAdded && styles.memberNameDisabled
                      ]}>
                        {item.name}
                      </Text>
                      {isAlreadyAdded && (
                        <Text style={styles.alreadyAddedText}>등록됨</Text>
                      )}
                    </View>
                    
                    {!isAlreadyAdded && isSelected && (
                      <Ionicons name="checkmark-circle" size={20} color={Colors.primary} />
                    )}
                  </TouchableOpacity>
                );
              }}
              ListEmptyComponent={
                <Text style={styles.emptyMembersText}>등록된 멤버가 없습니다.</Text>
              }
            />
            
            <TouchableOpacity 
              style={[styles.modalConfirmBtn, selectedMemberIds.size === 0 && styles.disabledButton]}
              onPress={handleImportMembers}
              disabled={selectedMemberIds.size === 0}
            >
              <Text style={styles.modalConfirmText}>{selectedMemberIds.size}명 추가하기</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
  },
  headerSection: {
    marginBottom: Spacing.xl,
  },
  pageTitle: {
    fontSize: FontSize.xxl,
    fontWeight: 'bold',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  pageSubtitle: {
    fontSize: FontSize.base,
    color: Colors.textSecondary,
  },
  section: {
    marginBottom: Spacing.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  label: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: Layout.radius.md,
    padding: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    height: 100,
  },
  playerList: {
    gap: Spacing.sm,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerIndex: {
    width: 24,
    alignItems: 'center',
    marginRight: Spacing.sm,
  },
  playerIndexText: {
    color: Colors.textTertiary,
    fontWeight: 'bold',
    fontSize: FontSize.sm,
  },
  playerInput: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: Layout.radius.md,
    padding: Spacing.md,
    fontSize: FontSize.base,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  removeButton: {
    padding: Spacing.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  removeButtonText: {
    fontSize: 20,
    color: Colors.textTertiary,
    fontWeight: 'bold',
  },
  addButtonSmall: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#F1F5F9',
    borderRadius: 6,
  },
  importButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    backgroundColor: '#ECFDF5',
    borderRadius: 6,
    gap: 4,
  },
  addButtonTextSmall: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: FontSize.sm,
  },
  importButtonText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: FontSize.sm,
  },
  footerSpacing: {
    height: 80,
  },
  footer: {
    padding: Spacing.lg,
    backgroundColor: Colors.background,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  createButton: {
    backgroundColor: Colors.accent,
    borderRadius: Layout.radius.xl,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    shadowColor: Colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
    ...(Platform.OS === 'web' && {
      boxShadow: '0 4px 12px rgba(212, 244, 26, 0.4)',
    }),
  },
  disabledButton: {
    opacity: 0.7,
  },
  createButtonText: {
    color: Colors.primaryDark,
    fontSize: FontSize.lg,
    fontWeight: 'bold',
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    height: '70%',
    padding: Spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.text,
  },
  memberList: {
    flex: 1,
  },
  memberItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  memberItemDisabled: {
    backgroundColor: '#F8FAFC',
    opacity: 0.6,
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  memberItemSelected: {
    backgroundColor: '#F0FDF4',
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  memberNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  memberName: {
    fontSize: 16,
    color: Colors.text,
  },
  memberNameSelected: {
    color: Colors.primary,
    fontWeight: '600',
  },
  memberNameDisabled: {
    color: Colors.textTertiary,
    textDecorationLine: 'line-through',
  },
  alreadyAddedText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
    backgroundColor: '#DCFCE7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  emptyMembersText: {
    textAlign: 'center',
    color: Colors.textTertiary,
    marginTop: 40,
  },
  modalConfirmBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  modalConfirmText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});

export default CreateTournamentScreen;
