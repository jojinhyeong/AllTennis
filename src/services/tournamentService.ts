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

  // matches를 Map 형태로 저장 (ID를 Key로 사용)
  const matchesMap: Record<string, any> = {};

  tournament.matches.forEach((match) => {
    const cleanMatch: Record<string, any> = {
      id: match.id,
      round: match.round,
      matchNumber: match.matchNumber,
      status: match.status,
    };

    if (match.player1) cleanMatch.player1 = match.player1;
    if (match.player2) cleanMatch.player2 = match.player2;
    if (match.player1Score !== undefined) cleanMatch.player1Score = match.player1Score;
    if (match.player2Score !== undefined) cleanMatch.player2Score = match.player2Score;
    if (match.winner) cleanMatch.winner = match.winner;
    if (match.nextMatchId) cleanMatch.nextMatchId = match.nextMatchId;

    // 중요: match.id를 Key로 사용
    matchesMap[match.id] = cleanMatch;
  });

  const cleanTournament: Record<string, any> = {
    id: newTournamentRef.key || '',
    name: tournament.name,
    format: tournament.format,
    players: tournament.players,
    matches: matchesMap,
    status: tournament.status,
    createdAt: now,
    updatedAt: now,
  };

  if (tournament.description) {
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
    const data = snapshot.val();
    if (data.matches && !Array.isArray(data.matches)) {
      data.matches = Object.values(data.matches);
    }
    return data as Tournament;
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
    return Object.values(tournaments).map((t: any) => {
      if (t.matches && !Array.isArray(t.matches)) {
        t.matches = Object.values(t.matches);
      }
      return t;
    }) as Tournament[];
  }
  return [];
};

/**
 * 토너먼트 업데이트
 */
export const updateTournament = async (tournamentId: string, updates: Partial<Tournament>): Promise<void> => {
  const database = getFirebaseDatabase();
  const tournamentRef = ref(database, `${TOURNAMENTS_PATH}/${tournamentId}`);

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
      const rawData = snapshot.val();
      const data = { ...rawData };

      // matches 데이터 정규화 (Map -> Array)
      if (data.matches) {
        let matchesArray: Match[] = [];

        if (Array.isArray(data.matches)) {
          matchesArray = data.matches.filter((m: any) => m);
        } else {
          matchesArray = Object.values(data.matches);
        }

        // 중복 제거 및 병합 (ID가 같은 경우 점수가 있는 데이터를 우선)
        const uniqueMatchesMap: Record<string, Match> = {};

        matchesArray.forEach((m: any) => {
          if (!m.id) return;

          const existing = uniqueMatchesMap[m.id];
          if (existing) {
            // 이미 존재하면, 점수 정보가 더 있는 쪽으로 병합
            uniqueMatchesMap[m.id] = {
              ...existing,
              ...m,
              player1Score: m.player1Score !== undefined ? m.player1Score : existing.player1Score,
              player2Score: m.player2Score !== undefined ? m.player2Score : existing.player2Score,
              winner: m.winner || existing.winner,
              status: m.status !== 'pending' ? m.status : existing.status
            };
          } else {
            uniqueMatchesMap[m.id] = m;
          }
        });

        matchesArray = Object.values(uniqueMatchesMap);

        // 정렬
        matchesArray.sort((a, b) => {
          if (a.round !== b.round) return b.round - a.round;
          return a.matchNumber - b.matchNumber;
        });

        // 점수 필드 보정 (undefined -> 0)
        matchesArray = matchesArray.map(m => ({
          ...m,
          player1Score: m.player1Score ?? 0,
          player2Score: m.player2Score ?? 0,
        }));

        data.matches = matchesArray;

        // 디버깅 로그
        const m1 = matchesArray.find(m => m.id === 'match_1');
        console.log(`[subscribe] match_1 score: ${m1?.player1Score}:${m1?.player2Score}`);
      } else {
        data.matches = [];
      }

      callback(data as Tournament);
    } else {
      callback(null);
    }
  });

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
      const tournamentList = Object.values(tournaments).map((t: any) => {
        if (t.matches && !Array.isArray(t.matches)) {
          t.matches = Object.values(t.matches);
        }
        return t;
      }) as Tournament[];
      callback(tournamentList);
    } else {
      callback([]);
    }
  });

  return () => {
    off(tournamentsRef);
  };
};

/**
 * 매치 업데이트 및 승자 진출 처리
 */
export const updateMatch = async (
  tournamentId: string,
  matchId: string,
  matchUpdates: Partial<Match>
): Promise<void> => {
  console.log(`[updateMatch] Start: matchId=${matchId}`);
  const database = getFirebaseDatabase();

  // 1. 경로 탐색 로직 제거 -> ID를 바로 Key로 사용
  // createTournament에서 ID를 Key로 저장했으므로 바로 접근 가능
  const matchPath = `${TOURNAMENTS_PATH}/${tournamentId}/matches/${matchId}`;
  const currentMatchRef = ref(database, matchPath);
  const snapshot = await get(currentMatchRef);

  // 만약 바로 못 찾으면, 이건 데이터 꼬임 문제임 (구형 데이터일 경우)
  // 하지만 지금은 신규 생성을 전제로 단순화
  if (!snapshot.exists()) {
    console.error(`[updateMatch] ERROR: Match ${matchId} not found at ${matchPath}. Re-create tournament.`);

    // 비상구: 구형 데이터(배열) 지원을 위해 한번만 더 검색
    const matchesRef = ref(database, `${TOURNAMENTS_PATH}/${tournamentId}/matches`);
    const mSnap = await get(matchesRef);
    if (mSnap.exists()) {
       const matches = mSnap.val();
       const key = Object.keys(matches).find(k => matches[k].id === matchId);
       if (key) {
         console.log(`[updateMatch] Found via fallback search: ${key}`);
         await update(ref(database, `${TOURNAMENTS_PATH}/${tournamentId}/matches/${key}`), matchUpdates);
         return; // 여기서 종료
       }
    }
    return;
  }

  const currentMatch = snapshot.val() as Match;

  // 2. 업데이트 (숫자 강제 변환)
  const cleanUpdates: Record<string, any> = {};
  Object.keys(matchUpdates).forEach((key) => {
    const value = matchUpdates[key as keyof Match];
    if (value !== undefined && value !== null) {
      if (key === 'player1Score' || key === 'player2Score') {
        cleanUpdates[key] = Number(value);
      } else {
        cleanUpdates[key] = value;
      }
    }
  });

  console.log(`[updateMatch] Updating path ${matchPath} with`, cleanUpdates);
  await update(currentMatchRef, cleanUpdates);

  // 3. 승자 진출
  if (matchUpdates.winner && matchUpdates.status === 'completed' && currentMatch.nextMatchId) {
    const winnerPlayer = currentMatch.player1?.id === matchUpdates.winner
      ? currentMatch.player1
      : currentMatch.player2;

    if (winnerPlayer) {
      // 다음 매치 경로: ID를 Key로 사용하므로 바로 접근 가능
      const nextMatchPath = `${TOURNAMENTS_PATH}/${tournamentId}/matches/${currentMatch.nextMatchId}`;
      const isPlayer1Slot = currentMatch.matchNumber % 2 !== 0;

      console.log(`[updateMatch] Advancing winner to ${nextMatchPath} (Slot: ${isPlayer1Slot ? 'player1' : 'player2'})`);

      // 다음 매치에 플레이어 정보 업데이트 (ID가 아니라 전체 객체 저장)
      await update(ref(database, nextMatchPath), {
        [isPlayer1Slot ? 'player1' : 'player2']: winnerPlayer
      });
    } else {
      console.error('[updateMatch] Winner player object not found');
    }
  }

  await updateTournament(tournamentId, {});
};

/**
 * 대진표 생성 (싱글 엘리미네이션)
 */
export const generateBracket = (players: Player[]): Match[] => {
  const matches: Match[] = [];
  const playerCount = players.length;

  // 2의 거듭제곱으로 맞춤 (부전승 포함)
  const bracketSize = Math.pow(2, Math.ceil(Math.log2(playerCount)));
  const rounds = Math.log2(bracketSize); // 예: 8강 -> 3라운드

  let matchIdCounter = 1;

  // 1. 모든 매치 생성 (ID 부여)
  // 라운드: 높은 숫자(8강) -> 낮은 숫자(결승) 순서로 생성하는 것이 일반적이나,
  // 여기서는 ID 관리를 위해 순서대로 생성하고 나중에 연결함
  for (let round = rounds; round >= 1; round--) {
    const matchesInRound = Math.pow(2, round - 1);

    for (let matchNum = 1; matchNum <= matchesInRound; matchNum++) {
      const matchId = `match_${matchIdCounter++}`;
      const isFirstRound = round === rounds; // 가장 높은 라운드가 첫 라운드

      let player1: Player | null = null;
      let player2: Player | null = null;

      if (isFirstRound) {
        const player1Index = (matchNum - 1) * 2;
        const player2Index = player1Index + 1;

        player1 = player1Index < players.length ? players[player1Index] : null;
        player2 = player2Index < players.length ? players[player2Index] : null;
      }

      matches.push({
        id: matchId,
        round,
        matchNumber: matchNum,
        player1: player1 || undefined,
        player2: player2 || undefined,
        status: isFirstRound && player1 && player2 ? 'pending' : 'pending',
        // nextMatchId는 아래에서 연결
      });
    }
  }

  // 2. 다음 매치(Next Match) 연결
  // 현재 매치가 (round, matchNum)일 때 -> 다음 매치는 (round - 1, ceil(matchNum / 2))
  matches.forEach(match => {
    if (match.round > 1) {
      const nextRound = match.round - 1;
      const nextMatchNum = Math.ceil(match.matchNumber / 2);

      const nextMatch = matches.find(m => m.round === nextRound && m.matchNumber === nextMatchNum);
      if (nextMatch) {
        match.nextMatchId = nextMatch.id;
      }
    }
  });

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

  const tournament: Omit<Tournament, 'id' | 'createdAt' | 'updatedAt'> = {
    name,
    format: 'single_elimination',
    players,
    matches,
    status: 'active',
    ...(description && { description }),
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
