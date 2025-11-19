
export enum Position {
  GK = 'GK',
  DEF = 'DEF',
  MID = 'MID',
  FWD = 'FWD',
}

export enum Morale {
  Angry = 'Angry',
  Unhappy = 'Unhappy',
  Neutral = 'Neutral',
  Happy = 'Happy',
  Ecstatic = 'Ecstatic',
}

export enum StaffRole {
  Assistant = 'Assistant Manager',
  Scout = 'Head Scout',
  Physio = 'Head Physio',
  Youth = 'Academy Director'
}

export interface PlayerHistory {
  season: number;
  clubId: string;
  matches: number;
  goals: number;
  rating: number;
}

export interface League {
  id: string;
  name: string;
  tier: number; // 1 = Top flight, 2 = Second tier
  region: string; // 'UK', 'Europe', 'Americas', 'Asia'
  logoColor: string;
}

export interface Player {
  id: string;
  firstName: string;
  lastName: string;
  age: number;
  position: Position;
  rating: number; // 1-99
  potential: number; // 1-99
  clubId: string;
  marketValue: number;
  wage: number;
  contractExpiry: number; // Year
  morale: Morale;
  avatarSeed: string; // Used to generate unique face
  transferListed: boolean;
  stats: {
    pace: number;
    shooting: number;
    passing: number;
    defense: number;
    physical: number;
    matchesPlayed: number;
    goals: number;
    assists: number;
    cleanSheets: number;
    averageRating: number;
  };
  history: PlayerHistory[];
}

export interface Staff {
  id: string;
  name: string;
  role: StaffRole;
  rating: number; // 1-99
  wage: number;
  avatarSeed: string;
}

export interface Stadium {
  name: string;
  capacity: number;
  ticketPrice: number;
  condition: number; // 1-100
}

export interface Finance {
  budget: number;
  weeklyWageBill: number;
  seasonRevenue: number;
  seasonExpenses: number;
}

export interface Club {
  id: string;
  name: string;
  shortName: string;
  leagueId: string; // Link to League
  primaryColor: string; // Hex
  secondaryColor: string; // Hex
  reputation: number; // 1-1000
  
  // Operations
  stadium: Stadium;
  finance: Finance;
  staff: Staff[];
  
  // League Stats
  points: number;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalDifference: number;
  goalsFor: number;
  goalsAgainst: number;
  tactic: string;
}

export interface MatchEvent {
  minute: number;
  type: 'GOAL' | 'CARD_YELLOW' | 'CARD_RED' | 'SUB' | 'INJURY';
  description: string;
  clubId: string;
  playerId?: string;
}

export interface Fixture {
  id: string;
  week: number;
  leagueId: string;
  homeTeamId: string;
  awayTeamId: string;
  played: boolean;
  homeScore: number;
  awayScore: number;
  events: MatchEvent[];
  attendance: number;
}

export interface Message {
  id: string;
  sender: string;
  subject: string;
  body: string;
  date: string;
  read: boolean;
  type: 'NEWS' | 'TRANSFER' | 'INJURY' | 'BOARD' | 'JOB_OFFER';
  data?: {
    clubId?: string; // For Job Offers
    wage?: number;
  };
}

export interface GameState {
  currentWeek: number;
  currentSeason: number;
  userClubId: string;
  leagues: League[];
  clubs: Club[];
  players: Player[]; // All players in the world
  fixtures: Fixture[];
  messages: Message[];
  transferMarketOpen: boolean;
}
