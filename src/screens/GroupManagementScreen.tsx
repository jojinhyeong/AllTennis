import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert, ActivityIndicator, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, FontSize, Layout } from '@constants';
import { addMember, deleteMember, subscribeToMembers } from '@services/groupService';
import type { Player } from '@types';

const GroupManagementScreen: React.FC = () => {
  const navigation = useNavigation();
  const [members, setMembers] = useState<Player[]>([]);
  const [newName, setNewName] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToMembers((data) => {
      setMembers(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleAddMember = async () => {
    if (!newName.trim()) {
      Alert.alert('알림', '이름을 입력해주세요.');
      return;
    }

    setAdding(true);
    try {
      await addMember(newName.trim());
      setNewName('');
    } catch (error) {
      console.error(error);
      Alert.alert('오류', '멤버 추가 중 문제가 발생했습니다.');
    } finally {
      setAdding(false);
    }
  };

  const handleDeleteMember = (id: string, name: string) => {
    if (Platform.OS === 'web') {
      if (window.confirm(`${name} 님을 삭제하시겠습니까?`)) {
        deleteMember(id);
      }
    } else {
      Alert.alert(
        '멤버 삭제',
        `${name} 님을 삭제하시겠습니까?`,
        [
          { text: '취소', style: 'cancel' },
          { text: '삭제', style: 'destructive', onPress: () => deleteMember(id) },
        ]
      );
    }
  };

  const renderItem = ({ item }: { item: Player }) => (
    <View style={styles.memberCard}>
      <View style={styles.memberInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
        </View>
        <Text style={styles.memberName}>{item.name}</Text>
      </View>
      <TouchableOpacity onPress={() => handleDeleteMember(item.id, item.name)} style={styles.deleteButton}>
        <Ionicons name="trash-outline" size={20} color={Colors.textTertiary} />
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.headerContainer} edges={['top']}>
        <View style={styles.headerContent}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
             <Ionicons name="arrow-back" size={24} color={Colors.text} />
          </TouchableOpacity>
          <View style={styles.headerTexts}>
            <Text style={styles.headerTitle}>그룹 멤버 관리</Text>
            <Text style={styles.headerSubtitle}>자주 함께하는 멤버를 등록하세요</Text>
          </View>
        </View>
      </SafeAreaView>

      <View style={styles.inputSection}>
        <TextInput
          style={styles.input}
          placeholder="새 멤버 이름 입력"
          placeholderTextColor={Colors.textTertiary}
          value={newName}
          onChangeText={setNewName}
          onSubmitEditing={handleAddMember}
        />
        <TouchableOpacity 
          style={[styles.addButton, (!newName.trim() || adding) && styles.disabledButton]} 
          onPress={handleAddMember}
          disabled={!newName.trim() || adding}
        >
          {adding ? (
            <ActivityIndicator size="small" color="#FFF" />
          ) : (
            <Ionicons name="add" size={24} color="#FFF" />
          )}
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : (
        <FlatList
          data={members}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>등록된 멤버가 없습니다.</Text>
              <Text style={styles.emptySubText}>새로운 멤버를 추가해보세요!</Text>
            </View>
          }
        />
      )}
    </View>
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
  // Header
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
  
  // Input Section
  inputSection: {
    flexDirection: 'row',
    padding: Spacing.lg,
    gap: Spacing.sm,
    backgroundColor: '#FFFFFF',
    marginBottom: 1,
  },
  input: {
    flex: 1,
    height: 48,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    paddingHorizontal: Spacing.md,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  disabledButton: {
    backgroundColor: '#94A3B8',
    shadowOpacity: 0,
    elevation: 0,
  },

  // List
  listContent: {
    padding: Spacing.lg,
    paddingBottom: 40,
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: Spacing.md,
    borderRadius: 12,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  memberInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F1F5F9', // Light Gray
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textSecondary,
  },
  memberName: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
  },
  deleteButton: {
    padding: 8,
  },
  
  // Empty State
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  emptySubText: {
    fontSize: 14,
    color: Colors.textTertiary,
  },
});

export default GroupManagementScreen;

