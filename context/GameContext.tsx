
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { GameState, Club, Player, Fixture, MatchEvent, Message, Morale } from '../types';
import { initializeGame } from '../utils/generator';
import { generateMatchReport } from '../services/geminiService';

interface GameContextType {
  gameState: GameState | null;
  loading: boolean;
  simulateWeek: () => Promise<void>;
  resetGame: () => void;
  advanceToNextWeek: () => void;
  saveGame: () => void;
  buyPlayer: (player: Player) => void;
  transferListPlayer: (playerId: string) => void;
  acceptJob: (clubId: string) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
  const context = useContext(GameContext);
  if (!context) throw new Error("useGame must be used within a GameProvider");
  return context;
};

const calculateMatchResult = (home: Club, away: Club, homePlayers: Player[], awayPlayers: Player[]): {homeScore: number, awayScore: number, events: MatchEvent[], attendance: number} => {
    const getTeamStrength = (players: Player[]) => {
        if (players.length === 0) return 50;
        const avgRating = players.reduce((acc, p) => acc + p.rating, 0) / players.length;
        // Defense multiplier
        const defRating = players.filter(p => p.position === 'DEF' || p.position === 'GK').reduce((acc,p) => acc + p.rating, 0);
        // Attack multiplier
        const attRating = players.filter(p => p.position === 'MID' || p.position === 'FWD').reduce((acc,p) => acc + p.rating, 0);
        return avgRating + (Math.random() * 5);
    };
    
    const homeStr = getTeamStrength(homePlayers) * 1.10; // Home advantage
    const awayStr = getTeamStrength(awayPlayers);
    
    let homeScore = 0;
    let awayScore = 0;
    const events: MatchEvent[] = [];

    // Simulate match events
    const actions = 10 + Math.floor(Math.random() * 5); 
    
    for(let i=0; i<actions; i++) {
        const minute = Math.floor(Math.random() * 90) + 1;
        const diff = homeStr - awayStr;
        const roll = Math.random() * 100;

        // Goal Probability Logic
        if (roll < 5 + (diff/10)) {
            // Home Chance
            if (Math.random() > 0.6) {
                homeScore++;
                events.push({ minute, type: 'GOAL', description: 'Goal scored for Home!', clubId: home.id });
            }
        } else if (roll > 95 - (diff/10)) {
            // Away Chance
            if (Math.random() > 0.6) {
                awayScore++;
                events.push({ minute, type: 'GOAL', description: 'Goal scored for Away!', clubId: away.id });
            }
        }

        // Random Cards
        if (Math.random() < 0.03) events.push({ minute, type: 'CARD_YELLOW', description: 'Yellow Card', clubId: Math.random() > 0.5 ? home.id : away.id });
    }

    // Sort events by minute
    events.sort((a,b) => a.minute - b.minute);

    // Attendance
    const attendance = Math.floor(home.stadium.capacity * (0.7 + (Math.random() * 0.3)));

    return { homeScore, awayScore, events, attendance };
};

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('apex_manager_save_v3');
    if (saved) {
        try {
            setGameState(JSON.parse(saved));
        } catch(e) {
            resetGame();
        }
    } else {
        resetGame();
    }
  }, []);

  const resetGame = () => {
    setLoading(true);
    setTimeout(() => {
        const initial = initializeGame();
        setGameState(initial);
        setLoading(false);
        localStorage.removeItem('apex_manager_save_v3');
    }, 800);
  };

  const saveGame = () => {
    if(gameState) localStorage.setItem('apex_manager_save_v3', JSON.stringify(gameState));
  };

  const buyPlayer = (player: Player) => {
    if (!gameState) return;
    const userClub = gameState.clubs.find(c => c.id === gameState.userClubId);
    if (!userClub) return;

    if (userClub.finance.budget >= player.marketValue) {
        const updatedClubs = gameState.clubs.map(c => {
            if (c.id === userClub.id) {
                return { ...c, finance: { ...c.finance, budget: c.finance.budget - player.marketValue, weeklyWageBill: c.finance.weeklyWageBill + player.wage } };
            }
            if (c.id === player.clubId) {
                return { ...c, finance: { ...c.finance, budget: c.finance.budget + player.marketValue, weeklyWageBill: c.finance.weeklyWageBill - player.wage } };
            }
            return c;
        });

        const updatedPlayers = gameState.players.map(p => {
            if (p.id === player.id) {
                return { ...p, clubId: userClub.id, transferListed: false, morale: Morale.Happy };
            }
            return p;
        });
        
        const msg: Message = {
            id: crypto.randomUUID(),
            sender: 'Director of Football',
            subject: 'Transfer Completed',
            body: `We have successfully signed ${player.firstName} ${player.lastName} for $${(player.marketValue/1000000).toFixed(1)}M.`,
            date: new Date().toISOString().split('T')[0],
            read: false,
            type: 'TRANSFER'
        };

        setGameState({ ...gameState, clubs: updatedClubs, players: updatedPlayers, messages: [msg, ...gameState.messages] });
        saveGame();
    }
  };

  const transferListPlayer = (playerId: string) => {
      if(!gameState) return;
      const updatedPlayers = gameState.players.map(p => {
          if(p.id === playerId) return { ...p, transferListed: !p.transferListed };
          return p;
      });
      setGameState({ ...gameState, players: updatedPlayers });
  };

  const acceptJob = (clubId: string) => {
      if (!gameState) return;
      const newClub = gameState.clubs.find(c => c.id === clubId);
      if(!newClub) return;

      const msg: Message = {
        id: crypto.randomUUID(),
        sender: 'Press Association',
        subject: 'Managerial Appointment',
        body: `You have officially been appointed as the new manager of ${newClub.name}. Good luck!`,
        date: new Date().toISOString().split('T')[0],
        read: false,
        type: 'BOARD'
      };

      setGameState({
          ...gameState,
          userClubId: clubId,
          messages: [msg, ...gameState.messages]
      });
      saveGame();
  };

  const simulateWeek = useCallback(async () => {
    if (!gameState) return;
    setLoading(true);

    const newFixtures = [...gameState.fixtures];
    const weekFixtures = newFixtures.filter(f => f.week === gameState.currentWeek);
    const newClubs = [...gameState.clubs];
    
    // Simulate finances (Weekly)
    newClubs.forEach(c => {
        c.finance.budget -= c.finance.weeklyWageBill;
    });

    let userMatchDetails: string | null = null;

    // Simulate all matches across all leagues
    await Promise.all(weekFixtures.map(async (fixture) => {
        const homeClub = newClubs.find(c => c.id === fixture.homeTeamId)!;
        const awayClub = newClubs.find(c => c.id === fixture.awayTeamId)!;
        
        // Get top 11 players
        const homePlayers = gameState.players.filter(p => p.clubId === homeClub.id).sort((a,b) => b.rating - a.rating).slice(0, 11);
        const awayPlayers = gameState.players.filter(p => p.clubId === awayClub.id).sort((a,b) => b.rating - a.rating).slice(0, 11);

        const result = calculateMatchResult(homeClub, awayClub, homePlayers, awayPlayers);

        // Financials from match
        const ticketRevenue = result.attendance * homeClub.stadium.ticketPrice;
        homeClub.finance.budget += ticketRevenue;
        homeClub.finance.seasonRevenue += ticketRevenue;

        // Update Club Stats
        const updateStats = (club: Club, scored: number, conceded: number) => {
            club.played++;
            club.goalsFor += scored;
            club.goalsAgainst += conceded;
            club.goalDifference = club.goalsFor - club.goalsAgainst;
            if (scored > conceded) club.won++;
            else if (scored === conceded) club.drawn++;
            else club.lost++;
            club.points = (club.won * 3) + club.drawn;
        };

        updateStats(homeClub, result.homeScore, result.awayScore);
        updateStats(awayClub, result.awayScore, result.homeScore);

        // Gemini Integration only for user's match to save API calls/time
        if (homeClub.id === gameState.userClubId || awayClub.id === gameState.userClubId) {
           try {
             const report = await generateMatchReport(
                { ...fixture, homeScore: result.homeScore, awayScore: result.awayScore, events: result.events, attendance: result.attendance },
                homeClub,
                awayClub
             );
             userMatchDetails = report;
           } catch (e) { console.error(e); }
        }

        // Update fixture
        const fixtureIndex = newFixtures.findIndex(f => f.id === fixture.id);
        newFixtures[fixtureIndex] = {
            ...fixture,
            played: true,
            homeScore: result.homeScore,
            awayScore: result.awayScore,
            events: result.events,
            attendance: result.attendance
        };
    }));

    const newMessages = [...gameState.messages];
    if (userMatchDetails) {
        newMessages.unshift({
            id: crypto.randomUUID(),
            sender: 'Press Officer',
            subject: `Match Report: Week ${gameState.currentWeek}`,
            body: userMatchDetails,
            date: new Date().toISOString().split('T')[0],
            read: false,
            type: 'NEWS'
        });
    }

    // Chance for Job Offer (every 4 weeks, 5% chance if winning)
    if (gameState.currentWeek % 4 === 0) {
        const userClub = newClubs.find(c => c.id === gameState.userClubId);
        if (userClub && userClub.won > userClub.played * 0.5) {
            // Good performance
            if (Math.random() > 0.7) {
                const potentialClubs = newClubs.filter(c => c.id !== userClub.id && c.reputation > userClub.reputation - 100);
                if (potentialClubs.length > 0) {
                    const offeringClub = potentialClubs[Math.floor(Math.random() * potentialClubs.length)];
                    newMessages.unshift({
                        id: crypto.randomUUID(),
                        sender: offeringClub.name,
                        subject: 'Job Offer: Manager Position',
                        body: `We have been impressed with your performance at ${userClub.name}. We would like to offer you the managerial role at ${offeringClub.name}.`,
                        date: new Date().toISOString().split('T')[0],
                        read: false,
                        type: 'JOB_OFFER',
                        data: { clubId: offeringClub.id }
                    });
                }
            }
        }
    }

    setGameState(prev => prev ? {
        ...prev,
        clubs: newClubs,
        fixtures: newFixtures,
        messages: newMessages
    } : null);

    setLoading(false);
  }, [gameState]);

  const advanceToNextWeek = () => {
    if(gameState) {
        setGameState({ ...gameState, currentWeek: gameState.currentWeek + 1 });
        saveGame();
    }
  };

  return (
    <GameContext.Provider value={{ gameState, loading, simulateWeek, resetGame, advanceToNextWeek, saveGame, buyPlayer, transferListPlayer, acceptJob }}>
      {children}
    </GameContext.Provider>
  );
};
