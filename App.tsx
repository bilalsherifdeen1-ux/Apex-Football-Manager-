
import React, { useState } from 'react';
import { GameProvider, useGame } from './context/GameContext';
import { Button, Card, StatBox, Badge, Tabs, Avatar, Modal, ProgressBar } from './components/UIComponents';
import { 
  LayoutDashboard, Users, Shirt, Calendar, 
  TrendingUp, DollarSign, Activity, Landmark, Globe, Briefcase
} from 'lucide-react';
import { Player } from './types';

// --- Sub Components ---

const Sidebar: React.FC<{ currentView: string, setView: (v: string) => void }> = ({ currentView, setView }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'squad', label: 'Squad', icon: Shirt },
    { id: 'tactics', label: 'Tactics', icon: Users },
    { id: 'fixtures', label: 'Schedule', icon: Calendar },
    { id: 'transfers', label: 'Transfers', icon: TrendingUp },
    { id: 'club', label: 'Club', icon: Landmark },
    { id: 'world', label: 'World', icon: Globe },
  ];

  return (
    <div className="hidden md:flex flex-col w-64 bg-slate-950 border-r border-slate-800 h-screen fixed left-0 top-0 z-20 shadow-2xl">
      <div className="p-8 border-b border-slate-800/50 flex items-center justify-center flex-col">
        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full mb-3 flex items-center justify-center shadow-lg shadow-amber-900/50 border-4 border-slate-800">
            <span className="font-oswald text-2xl font-bold text-slate-900">A</span>
        </div>
        <h1 className="text-lg font-bold text-white font-oswald tracking-widest">APEX <span className="text-amber-500">MGR</span></h1>
      </div>
      <nav className="flex-1 overflow-y-auto py-6 space-y-1 px-4">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center px-4 py-3 text-xs font-bold uppercase tracking-wide transition-all rounded-lg group ${
              currentView === item.id 
                ? 'bg-amber-600/10 text-amber-500 border border-amber-600/20 shadow-inner' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            <item.icon size={16} className={`mr-3 transition-colors ${currentView === item.id ? 'text-amber-500' : 'text-slate-500 group-hover:text-slate-300'}`} />
            {item.label}
          </button>
        ))}
      </nav>
      <div className="p-6 border-t border-slate-800 bg-slate-900/30">
        <div className="flex items-center justify-between text-xs text-slate-500 uppercase tracking-wider">
            <span>Offline Mode</span>
            <span className="text-amber-700">v2.1.0</span>
        </div>
      </div>
    </div>
  );
};

const MatchDayModal: React.FC<{ isOpen: boolean, onClose: () => void, simFn: () => Promise<void> }> = ({ isOpen, onClose, simFn }) => {
    const [status, setStatus] = useState('READY'); // READY, SIMULATING, FINISHED
    const { gameState } = useGame();
    
    const handleSim = async () => {
        setStatus('SIMULATING');
        await simFn();
        setStatus('FINISHED');
    };

    if (!gameState || !isOpen) return null;

    const userClub = gameState.clubs.find(c => c.id === gameState.userClubId);
    const fixture = gameState.fixtures.find(f => f.week === gameState.currentWeek && (f.homeTeamId === userClub?.id || f.awayTeamId === userClub?.id));
    
    if (!fixture && status !== 'FINISHED') return null;
    
    const playedFixture = gameState.fixtures.find(f => f.week === gameState.currentWeek && f.played && (f.homeTeamId === userClub?.id || f.awayTeamId === userClub?.id));
    const opponentId = fixture ? (fixture.homeTeamId === userClub?.id ? fixture.awayTeamId : fixture.homeTeamId) : (playedFixture?.homeTeamId === userClub?.id ? playedFixture?.awayTeamId : playedFixture?.homeTeamId);
    const opponent = gameState.clubs.find(c => c.id === opponentId);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Match Day Simulation">
            <div className="text-center space-y-8 py-4">
                <div className="flex justify-between items-center bg-slate-950 p-6 rounded-xl border border-slate-800 shadow-inner">
                    <div className="flex flex-col items-center w-1/3">
                        <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-amber-500 flex items-center justify-center text-2xl font-bold text-white mb-2">
                            {userClub?.shortName}
                        </div>
                        <span className="font-oswald text-lg text-white">{userClub?.name}</span>
                    </div>
                    <div className="flex flex-col items-center">
                         <div className="text-4xl font-oswald font-bold text-white">
                             {status === 'FINISHED' && playedFixture ? (
                                 <span className="text-amber-500">{playedFixture.homeTeamId === userClub?.id ? playedFixture.homeScore : playedFixture.awayScore} - {playedFixture.homeTeamId === userClub?.id ? playedFixture.awayScore : playedFixture.homeScore}</span>
                             ) : "VS"}
                         </div>
                         <span className="text-xs text-slate-500 uppercase mt-2">Week {gameState.currentWeek}</span>
                    </div>
                    <div className="flex flex-col items-center w-1/3">
                        <div className="w-16 h-16 rounded-full bg-slate-800 border-2 border-slate-600 flex items-center justify-center text-2xl font-bold text-white mb-2">
                            {opponent?.shortName}
                        </div>
                        <span className="font-oswald text-lg text-white">{opponent?.name}</span>
                    </div>
                </div>

                {status === 'READY' && (
                    <div>
                        <p className="text-slate-400 mb-6">The stadium is packed. The players are warming up.</p>
                        <Button onClick={handleSim} className="w-full py-4 text-lg bg-amber-600 hover:bg-amber-500 shadow-[0_0_20px_rgba(217,119,6,0.3)]">KICK OFF</Button>
                    </div>
                )}

                {status === 'SIMULATING' && (
                     <div className="py-10">
                         <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                         <p className="text-amber-500 font-oswald animate-pulse">MATCH IN PROGRESS...</p>
                     </div>
                )}

                {status === 'FINISHED' && playedFixture && (
                    <div className="space-y-4 text-left">
                        <h3 className="text-center text-slate-300 font-oswald uppercase border-b border-slate-700 pb-2">Match Events</h3>
                        <div className="max-h-40 overflow-y-auto space-y-2 bg-slate-950 p-4 rounded text-sm">
                            {playedFixture.events.length === 0 ? <p className="text-center text-slate-600">No major events.</p> : 
                                playedFixture.events.map((e, i) => (
                                    <div key={i} className="flex gap-3">
                                        <span className="text-amber-500 font-bold w-8">{e.minute}'</span>
                                        <span className="text-slate-300">{e.description}</span>
                                    </div>
                                ))
                            }
                        </div>
                        <Button onClick={() => { onClose(); setStatus('READY'); }} variant="secondary" className="w-full">Return to Office</Button>
                    </div>
                )}
            </div>
        </Modal>
    );
};

// --- Views ---

const WorldView: React.FC = () => {
    const { gameState } = useGame();
    const [selectedLeagueId, setSelectedLeagueId] = useState<string>('');

    if (!gameState) return null;
    
    // Set initial league if not set
    if (!selectedLeagueId && gameState.leagues.length > 0) setSelectedLeagueId(gameState.leagues[0].id);

    const league = gameState.leagues.find(l => l.id === selectedLeagueId);
    const leagueTable = gameState.clubs.filter(c => c.leagueId === selectedLeagueId).sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference);

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-oswald font-bold text-white uppercase">World Football</h2>
            
            <Tabs 
                tabs={gameState.leagues.map(l => ({ id: l.id, label: l.name }))}
                activeTab={selectedLeagueId}
                onChange={setSelectedLeagueId}
            />

            <Card title={`${league?.name} Standings`}>
                <div className="overflow-y-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs uppercase bg-slate-950 text-slate-200">
                            <tr>
                                <th className="px-4 py-3">#</th>
                                <th className="px-4 py-3">Club</th>
                                <th className="px-4 py-3 text-center">P</th>
                                <th className="px-4 py-3 text-center">W</th>
                                <th className="px-4 py-3 text-center">D</th>
                                <th className="px-4 py-3 text-center">L</th>
                                <th className="px-4 py-3 text-center">GD</th>
                                <th className="px-4 py-3 text-center">Pts</th>
                            </tr>
                        </thead>
                        <tbody>
                            {leagueTable.map((club, idx) => (
                                <tr key={club.id} className="border-b border-slate-800 hover:bg-slate-700/20">
                                    <td className="px-4 py-3 font-oswald">{idx+1}</td>
                                    <td className="px-4 py-3 font-medium text-white">{club.name}</td>
                                    <td className="px-4 py-3 text-center">{club.played}</td>
                                    <td className="px-4 py-3 text-center">{club.won}</td>
                                    <td className="px-4 py-3 text-center">{club.drawn}</td>
                                    <td className="px-4 py-3 text-center">{club.lost}</td>
                                    <td className="px-4 py-3 text-center">{club.goalDifference}</td>
                                    <td className="px-4 py-3 text-center font-bold text-amber-500">{club.points}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};

const DashboardView: React.FC = () => {
  const { gameState, advanceToNextWeek, simulateWeek, acceptJob } = useGame();
  const [showMatchModal, setShowMatchModal] = useState(false);

  if (!gameState) return null;

  const userClub = gameState.clubs.find(c => c.id === gameState.userClubId);
  const nextFixture = gameState.fixtures.find(f => 
    f.week === gameState.currentWeek && !f.played && 
    (f.homeTeamId === userClub?.id || f.awayTeamId === userClub?.id)
  );
  
  const isMatchWeekPlayed = gameState.fixtures.some(f => f.week === gameState.currentWeek && f.played && (f.homeTeamId === userClub?.id || f.awayTeamId === userClub?.id));

  // Current League Table
  const leagueTable = gameState.clubs.filter(c => c.leagueId === userClub?.leagueId).sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <MatchDayModal isOpen={showMatchModal} onClose={() => setShowMatchModal(false)} simFn={simulateWeek} />
      
      <div className="flex justify-between items-center">
         <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-slate-800 rounded-full flex items-center justify-center font-bold text-white border-2 border-amber-500">
                 {userClub?.shortName}
             </div>
             <div>
                 <h2 className="text-2xl font-oswald font-bold text-white tracking-wide uppercase">{userClub?.name}</h2>
                 <p className="text-slate-400 text-sm">Season {gameState.currentSeason} • Week {gameState.currentWeek}</p>
             </div>
         </div>
         <div>
             {!isMatchWeekPlayed ? (
                 <Button onClick={() => setShowMatchModal(true)} icon={Activity} variant="primary">Go to Match Day</Button>
             ) : (
                 <Button onClick={advanceToNextWeek} icon={Calendar} variant="secondary">Advance Week</Button>
             )}
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Finances Mini */}
          <Card className="lg:col-span-1 bg-gradient-to-br from-slate-800 to-slate-900 border-amber-900/30">
              <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-400 text-xs uppercase font-bold">Club Balance</h3>
                  <DollarSign className="text-amber-500" size={16}/>
              </div>
              <div className="text-2xl font-oswald font-bold text-white">${(userClub?.finance.budget || 0).toLocaleString()}</div>
              <div className="text-xs text-red-400 mt-1">Wage Bill: -${(userClub?.finance.weeklyWageBill || 0).toLocaleString()}/wk</div>
          </Card>
          
          {/* Team Strength */}
          <Card className="lg:col-span-1">
              <div className="flex items-center justify-between mb-4">
                  <h3 className="text-slate-400 text-xs uppercase font-bold">Squad Rating</h3>
                  <Activity className="text-amber-500" size={16}/>
              </div>
              <div className="text-2xl font-oswald font-bold text-white">78 <span className="text-sm text-slate-500 font-sans">AVG</span></div>
              <div className="text-xs text-green-400 mt-1">Morale: High</div>
          </Card>

          {/* Next Opponent */}
          <Card className="lg:col-span-2 bg-slate-900 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-10"><Activity size={100}/></div>
              <div className="relative z-10">
                 <h3 className="text-amber-500 text-xs uppercase font-bold mb-2">Next Fixture</h3>
                 {nextFixture ? (
                    <div className="flex items-center gap-4">
                        <div className="text-3xl font-oswald font-bold text-white">{gameState.clubs.find(c => c.id === nextFixture.awayTeamId)?.name}</div>
                        <Badge color="bg-slate-700">Home</Badge>
                    </div>
                 ) : (
                    <div className="text-slate-500">No upcoming match.</div>
                 )}
              </div>
          </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card title="League Table" className="lg:col-span-2 h-96">
             <div className="overflow-y-auto h-full">
                <table className="w-full text-sm text-left text-slate-400">
                    <thead className="text-xs uppercase bg-slate-950 text-slate-200 sticky top-0">
                        <tr>
                            <th className="px-4 py-3">#</th>
                            <th className="px-4 py-3">Club</th>
                            <th className="px-4 py-3 text-center">P</th>
                            <th className="px-4 py-3 text-center">GD</th>
                            <th className="px-4 py-3 text-center">Pts</th>
                        </tr>
                    </thead>
                    <tbody>
                        {leagueTable.map((club, idx) => (
                            <tr key={club.id} className={`border-b border-slate-800 hover:bg-slate-700/20 ${club.id === userClub?.id ? 'bg-amber-900/10 border-l-2 border-l-amber-500' : ''}`}>
                                <td className="px-4 py-3 font-oswald">{idx+1}</td>
                                <td className="px-4 py-3 font-medium text-white">{club.name}</td>
                                <td className="px-4 py-3 text-center">{club.played}</td>
                                <td className="px-4 py-3 text-center">{club.goalDifference}</td>
                                <td className="px-4 py-3 text-center font-bold text-amber-500">{club.points}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
             </div>
          </Card>

          <Card title="Inbox" className="h-96">
             <div className="space-y-2 overflow-y-auto h-full pr-2">
                 {gameState.messages.map(msg => (
                     <div key={msg.id} className={`p-3 bg-slate-900/50 border border-slate-800 rounded hover:border-amber-800 transition-colors cursor-pointer group ${msg.type === 'JOB_OFFER' ? 'border-l-4 border-l-amber-500' : ''}`}>
                         <div className="flex justify-between mb-1">
                             <span className="text-[10px] font-bold text-amber-600 uppercase">{msg.sender}</span>
                             <span className="text-[10px] text-slate-600">{msg.date}</span>
                         </div>
                         <h4 className="text-sm font-bold text-slate-200 group-hover:text-amber-500 transition-colors">{msg.subject}</h4>
                         <p className="text-xs text-slate-500 mt-1 line-clamp-2">{msg.body}</p>
                         {msg.type === 'JOB_OFFER' && msg.data?.clubId && (
                             <Button 
                                variant="success" 
                                className="w-full mt-2 text-[10px] py-1"
                                onClick={() => acceptJob(msg.data!.clubId!)}
                                icon={Briefcase}
                             >
                                Accept Job Offer
                             </Button>
                         )}
                     </div>
                 ))}
             </div>
          </Card>
      </div>
    </div>
  );
};

const SquadView: React.FC = () => {
    const { gameState, transferListPlayer } = useGame();
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

    if (!gameState) return null;
    const players = gameState.players.filter(p => p.clubId === gameState.userClubId).sort((a,b) => b.rating - a.rating);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)]">
            <Card title="First Team Squad" className="lg:col-span-2 flex flex-col">
                <div className="flex-1 overflow-y-auto">
                    <table className="w-full text-sm text-left text-slate-400">
                        <thead className="text-xs uppercase bg-slate-950 text-slate-200 sticky top-0 z-10">
                            <tr>
                                <th className="px-4 py-3">Pos</th>
                                <th className="px-4 py-3">Name</th>
                                <th className="px-4 py-3">OVR</th>
                                <th className="px-4 py-3">Age</th>
                                <th className="px-4 py-3">Morale</th>
                                <th className="px-4 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {players.map(p => (
                                <tr 
                                    key={p.id} 
                                    className={`border-b border-slate-800 hover:bg-slate-800/50 cursor-pointer transition-colors ${selectedPlayer?.id === p.id ? 'bg-amber-900/20' : ''}`}
                                    onClick={() => setSelectedPlayer(p)}
                                >
                                    <td className="px-4 py-3">
                                        <Badge color={p.position === 'GK' ? 'bg-yellow-700' : p.position === 'DEF' ? 'bg-blue-700' : p.position === 'MID' ? 'bg-emerald-700' : 'bg-red-700'}>{p.position}</Badge>
                                    </td>
                                    <td className="px-4 py-3 font-medium text-white">{p.firstName} {p.lastName}</td>
                                    <td className="px-4 py-3 font-bold font-oswald text-white">{p.rating}</td>
                                    <td className="px-4 py-3">{p.age}</td>
                                    <td className="px-4 py-3">
                                        <div className={`w-2 h-2 rounded-full ${p.morale === 'Happy' ? 'bg-green-500' : p.morale === 'Neutral' ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                                    </td>
                                    <td className="px-4 py-3 text-xs">{p.transferListed ? 'Listed' : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Card title="Player Profile" className="h-full overflow-y-auto bg-slate-900">
                {selectedPlayer ? (
                    <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="flex flex-col items-center pt-4">
                            <Avatar seed={selectedPlayer.avatarSeed} size="lg" className="mb-4 border-4 border-slate-800 shadow-2xl" />
                            <h2 className="text-2xl font-bold font-oswald text-white">{selectedPlayer.firstName} {selectedPlayer.lastName}</h2>
                            <div className="flex gap-2 mt-2">
                                <Badge>{selectedPlayer.position}</Badge>
                                <Badge color="bg-amber-700">{selectedPlayer.rating} OVR</Badge>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <StatBox label="Value" value={`$${(selectedPlayer.marketValue/1000000).toFixed(1)}M`} />
                            <StatBox label="Wage" value={`$${(selectedPlayer.wage/1000).toFixed(1)}k`} />
                            <StatBox label="Age" value={selectedPlayer.age} />
                            <StatBox label="Potential" value={selectedPlayer.potential} highlight />
                        </div>

                        <div className="space-y-3 bg-slate-800/50 p-4 rounded-lg border border-slate-800">
                            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-2">Attributes</h4>
                            <ProgressBar label="Pace" value={selectedPlayer.stats.pace} color="bg-blue-500" />
                            <ProgressBar label="Shooting" value={selectedPlayer.stats.shooting} color="bg-red-500" />
                            <ProgressBar label="Passing" value={selectedPlayer.stats.passing} color="bg-green-500" />
                            <ProgressBar label="Defense" value={selectedPlayer.stats.defense} color="bg-amber-500" />
                            <ProgressBar label="Physical" value={selectedPlayer.stats.physical} color="bg-purple-500" />
                        </div>

                        <div className="pt-4">
                            <Button 
                                onClick={() => transferListPlayer(selectedPlayer.id)} 
                                variant={selectedPlayer.transferListed ? 'secondary' : 'primary'} 
                                className="w-full"
                            >
                                {selectedPlayer.transferListed ? 'Remove from Transfer List' : 'Add to Transfer List'}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-600">
                        <Users size={48} className="mb-4 opacity-20" />
                        <p>Select a player to view detailed profile</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

const TransferMarketView: React.FC = () => {
    const { gameState, buyPlayer } = useGame();
    const [filter, setFilter] = useState('');
    const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null);

    if (!gameState) return null;

    // Players from other clubs, optionally filtered by listed status
    const marketPlayers = gameState.players
        .filter(p => p.clubId !== gameState.userClubId && (p.lastName.toLowerCase().includes(filter.toLowerCase()) || p.transferListed))
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 50); 

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-100px)]">
            <div className="lg:col-span-2 flex flex-col gap-4">
                <Card className="flex-1 flex flex-col">
                    <div className="p-4 border-b border-slate-700 bg-slate-900">
                        <input 
                            type="text" 
                            placeholder="Search players by name..." 
                            className="w-full bg-slate-800 border border-slate-600 rounded px-4 py-2 text-white focus:border-amber-500 focus:outline-none"
                            onChange={(e) => setFilter(e.target.value)}
                        />
                    </div>
                    <div className="flex-1 overflow-y-auto">
                        <table className="w-full text-sm text-left text-slate-400">
                            <thead className="text-xs uppercase bg-slate-950 text-slate-200 sticky top-0">
                                <tr>
                                    <th className="px-4 py-3">Name</th>
                                    <th className="px-4 py-3">Age</th>
                                    <th className="px-4 py-3">Pos</th>
                                    <th className="px-4 py-3">OVR</th>
                                    <th className="px-4 py-3">Value</th>
                                    <th className="px-4 py-3">Club</th>
                                </tr>
                            </thead>
                            <tbody>
                                {marketPlayers.map(p => (
                                    <tr 
                                        key={p.id} 
                                        className={`border-b border-slate-800 hover:bg-slate-800/50 cursor-pointer ${selectedPlayer?.id === p.id ? 'bg-amber-900/20' : ''}`}
                                        onClick={() => setSelectedPlayer(p)}
                                    >
                                        <td className="px-4 py-3 font-medium text-white flex items-center gap-2">
                                            {p.transferListed && <div className="w-2 h-2 bg-green-500 rounded-full" title="Transfer Listed"></div>}
                                            {p.firstName} {p.lastName}
                                        </td>
                                        <td className="px-4 py-3">{p.age}</td>
                                        <td className="px-4 py-3"><Badge>{p.position}</Badge></td>
                                        <td className="px-4 py-3 font-bold text-white">{p.rating}</td>
                                        <td className="px-4 py-3">${(p.marketValue/1000000).toFixed(1)}M</td>
                                        <td className="px-4 py-3 text-xs">{gameState.clubs.find(c => c.id === p.clubId)?.shortName}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Card>
            </div>

            <Card title="Scout Report" className="bg-slate-900">
                 {selectedPlayer ? (
                     <div className="space-y-6">
                         <div className="flex justify-between items-start">
                            <div className="flex gap-3 items-center">
                                 <Avatar seed={selectedPlayer.avatarSeed} size="lg" />
                                 <div>
                                    <h2 className="text-xl font-oswald font-bold text-white">{selectedPlayer.firstName} {selectedPlayer.lastName}</h2>
                                    <p className="text-sm text-slate-400">{gameState.clubs.find(c => c.id === selectedPlayer.clubId)?.name}</p>
                                 </div>
                             </div>
                             <div className="text-right">
                                 <div className="text-2xl font-bold text-amber-500">${(selectedPlayer.marketValue/1000000).toFixed(1)}M</div>
                                 <div className="text-xs text-slate-500">Estimated Fee</div>
                             </div>
                         </div>

                         <div className="grid grid-cols-2 gap-2">
                            <StatBox label="OVR" value={selectedPlayer.rating} />
                            <StatBox label="POT" value={selectedPlayer.potential} />
                            <StatBox label="Wage" value={`$${(selectedPlayer.wage/1000).toFixed(1)}k`} />
                            <StatBox label="Age" value={selectedPlayer.age} />
                         </div>

                         <div className="space-y-2">
                             <h4 className="text-xs uppercase font-bold text-slate-500">Key Attributes</h4>
                             <ProgressBar label="Pace" value={selectedPlayer.stats.pace} color="bg-slate-600" />
                             <ProgressBar label="Tech" value={selectedPlayer.stats.passing} color="bg-slate-600" />
                             <ProgressBar label="Power" value={selectedPlayer.stats.physical} color="bg-slate-600" />
                         </div>

                         <div className="pt-4 border-t border-slate-800">
                             <Button onClick={() => buyPlayer(selectedPlayer)} className="w-full mb-2" variant="primary">Make Offer (${(selectedPlayer.marketValue/1000000).toFixed(1)}M)</Button>
                             <Button className="w-full" variant="outline">Ask Scout for Analysis</Button>
                         </div>
                     </div>
                 ) : (
                     <div className="text-center text-slate-500 mt-10">Select a player to view transfer details.</div>
                 )}
            </Card>
        </div>
    );
};

const ClubManagementView: React.FC = () => {
    const { gameState } = useGame();
    const [tab, setTab] = useState('overview');

    if (!gameState) return null;
    const club = gameState.clubs.find(c => c.id === gameState.userClubId)!;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-oswald font-bold text-white uppercase">Club Operations</h2>
                <Badge color="bg-amber-700" size="md">Reputation: {club.reputation}</Badge>
            </div>

            <Tabs 
                tabs={[
                    { id: 'overview', label: 'Overview' },
                    { id: 'finance', label: 'Finances' },
                    { id: 'staff', label: 'Backroom Staff' },
                    { id: 'facilities', label: 'Stadium & Facilities' }
                ]}
                activeTab={tab}
                onChange={setTab}
            />

            {tab === 'overview' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card title="Club Identity">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-24 h-24 bg-slate-800 rounded-full flex items-center justify-center text-4xl font-bold text-slate-600 border-4 border-slate-700">
                                {club.shortName}
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">{club.name}</h3>
                                <p className="text-slate-400">Est. 1899</p>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <StatBox label="Chairman" value="Sir John Smith" />
                            <StatBox label="Stadium" value={club.stadium.name} />
                        </div>
                    </Card>
                    <Card title="Board Expectations">
                        <ul className="space-y-4 text-sm text-slate-300">
                            <li className="flex items-start gap-3">
                                <div className="w-2 h-2 mt-1.5 rounded-full bg-amber-500 shrink-0"></div>
                                <span>Finish in the top half of the league table.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="w-2 h-2 mt-1.5 rounded-full bg-amber-500 shrink-0"></div>
                                <span>Maintain wage budget under ${(club.finance.weeklyWageBill * 1.2).toLocaleString()}.</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <div className="w-2 h-2 mt-1.5 rounded-full bg-amber-500 shrink-0"></div>
                                <span>Develop 2 youth players into the first team.</span>
                            </li>
                        </ul>
                    </Card>
                </div>
            )}

            {tab === 'finance' && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 grid grid-cols-2 gap-4">
                        <StatBox label="Transfer Budget" value={`$${club.finance.budget.toLocaleString()}`} className="col-span-2" highlight />
                        <StatBox label="Weekly Wage Bill" value={`$${club.finance.weeklyWageBill.toLocaleString()}`} />
                        <StatBox label="Season Revenue" value={`$${club.finance.seasonRevenue.toLocaleString()}`} />
                    </div>
                    <Card className="lg:col-span-1 bg-slate-900">
                        <p className="text-slate-400 text-sm">Financial projection looks stable for the remainder of the season.</p>
                    </Card>
                </div>
            )}
            
            {tab === 'staff' && (
                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                     {club.staff.map(staff => (
                         <Card key={staff.id} className="text-center">
                             <Avatar seed={staff.avatarSeed} className="mx-auto mb-3" size="lg"/>
                             <h4 className="font-bold text-white">{staff.name}</h4>
                             <p className="text-xs text-amber-500 uppercase tracking-widest mb-2">{staff.role}</p>
                             <Badge>{staff.rating} Rating</Badge>
                         </Card>
                     ))}
                 </div>
            )}
        </div>
    );
};

// --- Main Layout ---

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState('dashboard');

  return (
    <GameProvider>
      <div className="flex min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-amber-500/30">
        <Sidebar currentView={currentView} setView={setCurrentView} />
        
        <main className="flex-1 md:ml-64 p-6 lg:p-10 overflow-x-hidden">
          <div className="max-w-7xl mx-auto">
             {currentView === 'dashboard' && <DashboardView />}
             {currentView === 'squad' && <SquadView />}
             {currentView === 'transfers' && <TransferMarketView />}
             {currentView === 'club' && <ClubManagementView />}
             {currentView === 'world' && <WorldView />}
             
             {/* Placeholders for other views */}
             {(currentView === 'tactics' || currentView === 'fixtures') && (
                 <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed border-slate-800 rounded-lg">
                     <h3 className="text-2xl font-oswald font-bold text-slate-700 uppercase">Coming Soon</h3>
                     <p className="text-slate-500">This module is under development.</p>
                 </div>
             )}
          </div>
        </main>
      </div>
    </GameProvider>
  );
};

export default App;
