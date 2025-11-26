import { ref, set, get, push, update, remove, onValue, off, DataSnapshot } from 'firebase/database';
import { getFirebaseDatabase } from './firebase';
import type { Tournament, Match, Player } from '@types';

const TOURNAMENTS_PATH = 'tournaments';

/**
 * 토너먼트 생성
 */
export const createTournament = async (tournament: Omit<Tournament, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> => {
  const database = getFirebaseDatabase();
  const tournamentsRef = ref(database, TOURNAMENTS_PATH);
  const newTournamentRef = push(tournamentsRef);
  
  const now = new Date().toISOString();
  
  // matches 배열에서 undefined 값 제거
  const cleanMatches = tournament.matches.map((match) => {
    const cleanMatch: Record<string, any> = {
      id: match.id,
      round: match.round,
      matchNumber: match.matchNumber,
      status: match.status,
    };
    
    // player1이 있으면 추가 (undefined가 아닌 경우만)
    if (match.player1 !== undefined && match.player1 !== null) {
      cleanMatch.player1 = match.player1;
    }
    
    // player2가 있으면 추가 (undefined가 아닌 경우만)
    if (match.player2 !== undefined && match.player2 !== null) {
      cleanMatch.player2 = match.player2;
    }
    
    // player1Score가 있으면 추가
    if (match.player1Score !== undefined && match.player1Score !== null) {
      cleanMatch.player1Score = match.player1Score;
    }
    
    // player2Score가 있으면 추가
    if (match.player2Score !== undefined && match.player2Score !== null) {
      cleanMatch.player2Score = match.player2Score;
    }
    
    // winner가 있으면 추가
    if (match.winner !== undefined && match.winner !== null) {
      cleanMatch.winner = match.winner;
    }
    
    // nextMatchId가 있으면 추가
    if (match.nextMatchId !== undefined && match.nextMatchId !== null) {
      cleanMatch.nextMatchId = match.nextMatchId;
    }
    
    return cleanMatch;
  });
  
  // undefined 값 제거 및 Firebase에 저장 가능한 형태로 변환
  const cleanTournament: Record<string, any> = {
    id: newTournamentRef.key || '',
    name: tournament.name,
    format: tournament.format,
    players: tournament.players,
    matches: cleanMatches,
    status: tournament.status,
    createdAt: now,
    updatedAt: now,
  };
  
  // description이 있으면 추가 (undefined가 아닌 경우만)
  if (tournament.description !== undefined && tournament.description !== null && tournament.description !== '') {
    cleanTournament.description = tournament.description;
  }

  await set(newTournamentRef, cleanTournament);
  return newTournamentRef.key || '';
};

/**
 * 토너먼트 조회
 */
export const getTournament = async (tournamentId: string): Promise<Tournament | null> => {
  const database = getFirebaseDatabase();
  const tournamentRef = ref(database, `${TOURNAMENTS_PATH}/${tournamentId}`);
  const snapshot = await get(tournamentRef);
  
  if (snapshot.exists()) {
    return snapshot.val() as Tournament;
  }
  return null;
};

/**
 * 모든 토너먼트 조회
 */
export const getAllTournaments = async (): Promise<Tournament[]> => {
  const database = getFirebaseDatabase();
  const tournamentsRef = ref(database, TOURNAMENTS_PATH);
  const snapshot = await get(tournamentsRef);
  
  if (snapshot.exists()) {
    const tournaments = snapshot.val();
    return Object.values(tournaments) as Tournament[];
  }
  return [];
};

/**
 * 토너먼트 업데이트
 */
export const updateTournament = async (tournamentId: string, updates: Partial<Tournament>): Promise<void> => {
  const database = getFirebaseDatabase();
  const tournamentRef = ref(database, `${TOURNAMENTS_PATH}/${tournamentId}`);
  
  // undefined 값 제거
  const cleanUpdates: Record<string, any> = {
    updatedAt: new Date().toISOString(),
  };
  
  Object.keys(updates).forEach((key) => {
    const value = updates[key as keyof Tournament];
    if (value !== undefined && value !== null) {
      cleanUpdates[key] = value;
    }
  });
  
  await update(tournamentRef, cleanUpdates);
};

/**
 * 토너먼트 삭제
 */
export const deleteTournament = async (tournamentId: string): Promise<void> => {
  const database = getFirebaseDatabase();
  const tournamentRef = ref(database, `${TOURNAMENTS_PATH}/${tournamentId}`);
  await remove(tournamentRef);
};

/**
 * 토너먼트 실시간 리스너 설정
 */
export const subscribeToTournament = (
  tournamentId: string,
  callback: (tournament: Tournament | null) => void
): (() => void) => {
  const database = getFirebaseDatabase();
  const tournamentRef = ref(database, `${TOURNAMENTS_PATH}/${tournamentId}`);
  
  onValue(tournamentRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      callback(snapshot.val() as Tournament);
    } else {
      callback(null);
    }
  });

  // 리스너 해제 함수 반환
  return () => {
    off(tournamentRef);
  };
};

/**
 * 모든 토너먼트 실시간 리스너 설정
 */
export const subscribeToAllTournaments = (
  callback: (tournaments: Tournament[]) => void
): (() => void) => {
  const database = getFirebaseDatabase();
  const tournamentsRef = ref(database, TOURNAMENTS_PATH);
  
  onValue(tournamentsRef, (snapshot: DataSnapshot) => {
    if (snapshot.exists()) {
      const tournaments = snapshot.val();
      const tournamentList = Object.values(tournaments) as Tournament[];
      callback(tournamentList);
    } else {
      callback([]);
    }
  });

  // 리스너 해제 함수 반환
  return () => {
    off(tournamentsRef);
  };
};

/**
 * 매치 업데이트
 */
export const updateMatch = async (
  tournamentId: string,
  matchId: string,
  matchUpdates: Partial<Match>
): Promise<void> => {
  const database = getFirebaseDatabase();
  const matchRef = ref(database, `${TOURNAMENTS_PATH}/${tournamentId}/matches/${matchId}`);
  
  // undefined 값 제거
  const cleanUpdates: Record<string, any> = {};
  Object.keys(matchUpdates).forEach((key) => {
    const value = matchUpdates[key as keyof Match];
    if (value !== undefined && value !== null) {
      cleanUpdates[key] = value;
    }
  });
  
  await update(matchRef, cleanUpdates);
  
  // 토너먼트 업데이트 시간 갱신
  await updateTournament(tournamentId, {});
};

/**
 * 대진표 생성 (싱글 엘리미네이션)
 */
export const generateBracket = (players: Player[]): Match[] => {
  const matches: Match[] = [];
  const playerCount = players.length;
  
  // 2의 거듭제곱이 아니면 빈 슬롯 추가
  const bracketSize = Math.pow(2, Math.ceil(Math.log2(playerCount)));
  const rounds = Math.log2(bracketSize);
  
  let matchIdCounter = 1;
  
  // 각 라운드별로 매치 생성
  for (let round = rounds; round >= 1; round--) {
    const matchesInRound = Math.pow(2, round - 1);
    
    for (let matchNum = 1; matchNum <= matchesInRound; matchNum++) {
      const matchId = `match_${matchIdCounter++}`;
      const isFirstRound = round === rounds;
      
      let player1: Player | null = null;
      let player2: Player | null = null;
      
      if (isFirstRound) {
        // 첫 라운드: 실제 플레이어 할당
        const player1Index = (matchNum - 1) * 2;
        const player2Index = player1Index + 1;
        
        player1 = player1Index < players.length ? players[player1Index] : null;
        player2 = player2Index < players.length ? players[player2Index] : null;
      }
      
      // 다음 라운드 매치 ID 계산
      let nextMatchId: string | undefined;
      if (round > 1) {
        const nextRoundMatchNum = Math.ceil(matchNum / 2);
        const nextRoundMatches = Math.pow(2, round - 2);
        const nextMatchIdCounter = matchIdCounter - matchesInRound + nextRoundMatches - nextRoundMatchNum;
        nextMatchId = `match_${nextMatchIdCounter}`;
      }
      
      matches.push({
        id: matchId,
        round,
        matchNumber: matchNum,
        player1: player1 || undefined,
        player2: player2 || undefined,
        status: isFirstRound && player1 && player2 ? 'pending' : 'pending',
        nextMatchId,
      });
    }
  }
  
  return matches;
};

/**
 * 토너먼트 생성 및 대진표 자동 생성
 */
export const createTournamentWithBracket = async (
  name: string,
  players: Player[],
  description?: string
): Promise<string> => {
  if (players.length < 2) {
    throw new Error('최소 2명 이상의 참가자가 필요합니다.');
  }

  const matches = generateBracket(players);
  
  // description이 제공된 경우에만 포함
  const tournament: Omit<Tournament, 'id' | 'createdAt' | 'updatedAt'> = {
    name,
    format: 'single_elimination',
    players,
    matches,
    status: 'draft',
    ...(description && { description }), // description이 있을 때만 추가
  };

  return await createTournament(tournament);
};

export default {
  createTournament,
  getTournament,
  getAllTournaments,
  updateTournament,
  deleteTournament,
  subscribeToTournament,
  subscribeToAllTournaments,
  updateMatch,
  generateBracket,
  createTournamentWithBracket,
};

