// 공통 타입 정의
export type RootStackParamList = {
  Home: undefined;
  TournamentList: undefined;
  TournamentDetail: { tournamentId: string };
  CreateTournament: undefined;
};

// Tournament 관련 타입 재export
export * from './tournament';

