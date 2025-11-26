import { ref, push, set, remove, onValue, off, DataSnapshot } from 'firebase/database';
import { getFirebaseDatabase } from './firebase';
import type { Player } from '@types';

const MEMBERS_PATH = 'members';

/**
 * 멤버 추가
 */
export const addMember = async (name: string): Promise<string> => {
  const database = getFirebaseDatabase();
  const membersRef = ref(database, MEMBERS_PATH);
  const newMemberRef = push(membersRef);
  
  const newMember: Player = {
    id: newMemberRef.key || '',
    name,
  };

  await set(newMemberRef, newMember);
  return newMemberRef.key || '';
};

/**
 * 멤버 삭제
 */
export const deleteMember = async (id: string): Promise<void> => {
  const database = getFirebaseDatabase();
  const memberRef = ref(database, `${MEMBERS_PATH}/${id}`);
  await remove(memberRef);
};

/**
 * 멤버 리스트 실시간 구독
 */
export const subscribeToMembers = (
  callback: (members: Player[]) => void
): (() => void) => {
  const database = getFirebaseDatabase();
  const membersRef = ref(database, MEMBERS_PATH);
  
  onValue(membersRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const membersList = Object.values(data) as Player[];
      // 이름순 정렬
      membersList.sort((a, b) => a.name.localeCompare(b.name));
      callback(membersList);
    } else {
      callback([]);
    }
  });

  return () => {
    off(membersRef);
  };
};

