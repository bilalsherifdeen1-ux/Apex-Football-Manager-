
import { Club, Player, Position, Morale, Fixture, Staff, StaffRole, League, GameState } from '../types';
import { FIRST_NAMES, LAST_NAMES, LEAGUE_PRESETS, CLUB_SUFFIXES, POSITIONS, COLORS } from '../constants';

const getRandomItem = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const generateStaff = (role: StaffRole): Staff => {
  const rating = randomInt(50, 95);
  return {
    id: crypto.randomUUID(),
    name: `${getRandomItem(FIRST_NAMES)} ${getRandomItem(LAST_NAMES)}`,
    role,
    rating,
    wage: rating * 500,
    avatarSeed: crypto.randomUUID()
  };
};

const generatePlayer = (clubId: string, tier: number, position?: Position): Player => {
  // Tier 1 = better players. Tier 2 = slightly worse.
  const tierMod = (2 - tier) * 10; // +10 for Tier 1, 0 for Tier 2
  
  const age = randomInt(17, 36);
  const pos = position || getRandomItem(POSITIONS);
  
  const baseQuality = randomInt(50 + tierMod, 80 + tierMod);
  
  let pace = 50, shooting = 50, passing = 50, defense = 50, physical = 50;

  if (pos === Position.FWD) {
    shooting = baseQuality + randomInt(5, 15);
    pace = baseQuality + randomInt(0, 10);
    defense = baseQuality - 30;
    passing = baseQuality - 5;
  } else if (pos === Position.MID) {
    passing = baseQuality + randomInt(5, 15);
    shooting = baseQuality;
    defense = baseQuality - 10;
  } else if (pos === Position.DEF) {
    defense = baseQuality + randomInt(10, 20);
    physical = baseQuality + randomInt(5, 15);
    shooting = baseQuality - 30;
    passing = baseQuality - 10;
  } else { // GK
    defense = baseQuality + randomInt(15, 25); 
    pace = baseQuality - 20;
    physical = baseQuality + randomInt(0, 10);
  }

  const clamp = (n: number) => Math.min(99, Math.max(10, Math.floor(n)));

  const rating = Math.floor((pace + shooting + passing + defense + physical) / 5);
  const potential = Math.min(99, rating + randomInt(0, Math.max(0, 28 - age)));
  
  const marketValue = Math.floor(rating * 150000 * (potential / rating) * (40 - age)); 
  const wage = Math.floor(marketValue * 0.004);

  return {
    id: crypto.randomUUID(),
    firstName: getRandomItem(FIRST_NAMES),
    lastName: getRandomItem(LAST_NAMES),
    age,
    position: pos,
    rating,
    potential,
    clubId,
    marketValue: Math.floor(marketValue),
    wage: Math.max(500, wage),
    contractExpiry: 2026 + randomInt(1, 4),
    morale: Morale.Neutral,
    transferListed: Math.random() < 0.05,
    avatarSeed: crypto.randomUUID(),
    stats: {
      pace: clamp(pace),
      shooting: clamp(shooting),
      passing: clamp(passing),
      defense: clamp(defense),
      physical: clamp(physical),
      matchesPlayed: 0,
      goals: 0,
      assists: 0,
      cleanSheets: 0,
      averageRating: 0
    },
    history: []
  };
};

const generateClub = (league: League, city: string): Club => {
  const suffix = getRandomItem(CLUB_SUFFIXES);
  const name = `${city} ${suffix}`;
  const reputation = randomInt(league.tier === 1 ? 600 : 300, league.tier === 1 ? 950 : 600);
  
  return {
    id: crypto.randomUUID(),
    name: name,
    shortName: city.substring(0, 3).toUpperCase(),
    leagueId: league.id,
    primaryColor: getRandomItem(COLORS),
    secondaryColor: '#ffffff',
    reputation,
    
    stadium: {
        name: `${city} Arena`,
        capacity: randomInt(20000, league.tier === 1 ? 80000 : 40000),
        ticketPrice: randomInt(30, league.tier === 1 ? 120 : 60),
        condition: randomInt(70, 100)
    },

    finance: {
        budget: reputation * 25000,
        weeklyWageBill: 0, 
        seasonRevenue: 0,
        seasonExpenses: 0,
    },

    staff: [
        generateStaff(StaffRole.Assistant),
        generateStaff(StaffRole.Scout),
        generateStaff(StaffRole.Physio),
        generateStaff(StaffRole.Youth)
    ],

    points: 0,
    played: 0,
    won: 0,
    drawn: 0,
    lost: 0,
    goalDifference: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    tactic: '4-3-3'
  };
};

export const generateFixtures = (clubs: Club[], leagueId: string): Fixture[] => {
  const fixtures: Fixture[] = [];
  const leagueClubs = clubs.filter(c => c.leagueId === leagueId);
  const numberOfTeams = leagueClubs.length;
  
  // Round robin algorithm
  const matchesPerRound = numberOfTeams / 2;
  const rounds = (numberOfTeams - 1) * 2; 

  for (let round = 0; round < rounds; round++) {
    for (let match = 0; match < matchesPerRound; match++) {
      const home = (round + match) % (numberOfTeams - 1);
      let away = (numberOfTeams - 1 - match + round) % (numberOfTeams - 1);
      if (match === 0) away = numberOfTeams - 1;

      const homeTeam = round % 2 === 0 ? leagueClubs[home] : leagueClubs[away];
      const awayTeam = round % 2 === 0 ? leagueClubs[away] : leagueClubs[home];

      fixtures.push({
        id: crypto.randomUUID(),
        week: round + 1,
        leagueId,
        homeTeamId: homeTeam.id,
        awayTeamId: awayTeam.id,
        played: false,
        homeScore: 0,
        awayScore: 0,
        attendance: 0,
        events: []
      });
    }
  }
  return fixtures;
};

export const initializeGame = (): GameState => {
  const leagues: League[] = LEAGUE_PRESETS.map(preset => ({
      id: crypto.randomUUID(),
      name: preset.name,
      tier: preset.tier,
      region: preset.region,
      logoColor: preset.color
  }));

  let allClubs: Club[] = [];
  let allPlayers: Player[] = [];
  let allFixtures: Fixture[] = [];

  // Generate clubs for each league based on cities
  leagues.forEach((league, idx) => {
      const cities = LEAGUE_PRESETS[idx].cities;
      const leagueClubs: Club[] = cities.map(city => generateClub(league, city));
      
      // Generate players for clubs
      leagueClubs.forEach(club => {
        for(let i=0; i<3; i++) allPlayers.push(generatePlayer(club.id, league.tier, Position.GK));
        for(let i=0; i<7; i++) allPlayers.push(generatePlayer(club.id, league.tier, Position.DEF));
        for(let i=0; i<7; i++) allPlayers.push(generatePlayer(club.id, league.tier, Position.MID));
        for(let i=0; i<5; i++) allPlayers.push(generatePlayer(club.id, league.tier, Position.FWD));
        
        // Calculate wages
        const clubPlayers = allPlayers.filter(p => p.clubId === club.id);
        club.finance.weeklyWageBill = clubPlayers.reduce((acc, p) => acc + p.wage, 0);
      });

      allClubs = [...allClubs, ...leagueClubs];
      allFixtures = [...allFixtures, ...generateFixtures(leagueClubs, league.id)];
  });

  // Default user club: Random Tier 2 club for challenge, or Tier 1 if desired. Let's pick a random one.
  const userClubId = allClubs[randomInt(0, allClubs.length - 1)].id;

  return {
    clubs: allClubs,
    players: allPlayers,
    fixtures: allFixtures,
    leagues,
    userClubId,
    currentWeek: 1,
    currentSeason: 2024,
    transferMarketOpen: true,
    messages: [{
      id: '1',
      sender: 'Board of Directors',
      subject: 'Welcome to the Club',
      body: 'We are delighted to have you. The league is tough this year, but we believe in your philosophy.',
      date: new Date().toISOString().split('T')[0],
      read: false,
      type: 'BOARD'
    }]
  };
};
