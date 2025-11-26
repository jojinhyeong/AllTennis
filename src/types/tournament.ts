// 토너먼트 관련 타입 정의

export interface Player {
  id: string;
  name: string;
  seed?: number; // 시드 번호 (선택사항)
}

export interface Match {
  id: string;
  round: number; // 라운드 번호 (1: 결승, 2: 준결승, 3: 4강 등)
  matchNumber: number; // 해당 라운드 내 매치 번호
  player1?: Player | null;
  player2?: Player | null;
  player1Score?: number;
  player2Score?: number;
  winner?: string | null; // Changed from Player to string (ID)
  status: 'pending' | 'in_progress' | 'completed';
  nextMatchId?: string; // 다음 라운드 매치 ID
}

export interface Tournament {
  id: string;
  name: string;
  description?: string;
  format: 'single_elimination' | 'double_elimination' | 'round_robin';
  players: Player[];
  matches: Match[];
  status: 'draft' | 'active' | 'completed';
  createdAt: string;
  updatedAt: string;
}

export interface TournamentBracket {
  tournament: Tournament;
  rounds: Match[][]; // 라운드별 매치 배열
}
