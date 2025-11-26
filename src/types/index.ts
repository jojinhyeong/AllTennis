import type { Tournament, Match, Player } from './tournament';

export type RootStackParamList = {
  Home: undefined;
  TournamentList: undefined;
  TournamentDetail: { tournamentId: string };
  CreateTournament: undefined;
  GroupManagement: undefined;
};

export type { Tournament, Match, Player };
