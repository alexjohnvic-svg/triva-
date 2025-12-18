
import React, { useEffect } from 'react';
import { GameState, LeaderboardEntry } from '../types';
// Fixed: Added TrendingUp to the lucide-react imports
import { Trophy, RotateCcw, Medal, Star, ChevronRight, TrendingUp } from 'lucide-react';

interface ResultsProps {
  state: GameState;
  onRestart: () => void;
}

const Results: React.FC<ResultsProps> = ({ state, onRestart }) => {
  const sortedPlayers = [...state.players].sort((a, b) => b.score - a.score);
  const winner = sortedPlayers[0];

  useEffect(() => {
    // Save to local leaderboard
    const newEntries: LeaderboardEntry[] = state.players.map(p => ({
      name: p.name,
      score: p.score,
      category: state.category,
      difficulty: state.difficulty,
      date: new Date().toLocaleDateString()
    }));

    const existing = JSON.parse(localStorage.getItem('trivia_leaderboard') || '[]');
    const updated = [...existing, ...newEntries]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    localStorage.setItem('trivia_leaderboard', JSON.stringify(updated));
  }, []);

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-10 animate-in zoom-in-95 duration-700">
      {/* Winner Spotlight */}
      <div className="relative p-1 bg-gradient-to-r from-yellow-400 via-orange-500 to-yellow-600 rounded-[3rem] shadow-[0_0_50px_rgba(234,179,8,0.3)]">
        <div className="bg-slate-900 rounded-[2.8rem] p-10 text-center space-y-4 overflow-hidden relative">
          {/* Confetti-like decoration */}
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-yellow-500/10 blur-3xl rounded-full"></div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-orange-500/10 blur-3xl rounded-full"></div>
          
          <div className="inline-block p-4 bg-yellow-500/20 rounded-full mb-2 animate-bounce">
            <Trophy size={64} className="text-yellow-400" />
          </div>
          <h1 className="text-5xl font-display font-bold text-white tracking-tight">
            QUIZ CHAMPION!
          </h1>
          <p className="text-slate-400 text-xl">The champion of the Verse has been crowned.</p>
          <div className="text-6xl font-display font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-500 py-4 drop-shadow-xl">
            {winner.name}
          </div>
          <div className="text-2xl font-bold text-white">
            Final Score: <span className="text-yellow-400">{winner.score}</span>
          </div>
        </div>
      </div>

      {/* Rankings Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-8 rounded-3xl shadow-xl">
          <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-2">
            <Medal className="text-cyan-400" /> Final Standings
          </h2>
          <div className="space-y-4">
            {sortedPlayers.map((p, idx) => (
              <div key={p.id} className="flex items-center justify-between bg-slate-900/50 p-4 rounded-2xl border border-slate-700/50">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${
                    idx === 0 ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                    idx === 1 ? 'bg-slate-300/20 text-slate-300 border border-slate-300/30' :
                    idx === 2 ? 'bg-orange-700/20 text-orange-500 border border-orange-500/30' :
                    'bg-slate-700/20 text-slate-500'
                  }`}>
                    {idx + 1}
                  </div>
                  <div>
                    <div className="font-bold text-white text-lg">{p.name}</div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <Star size={10} /> Max Streak: {p.maxStreak}
                    </div>
                  </div>
                </div>
                <div className="text-2xl font-display font-bold text-white">{p.score}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-8 rounded-3xl shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-white mb-6 flex items-center gap-2">
              <TrendingUp className="text-purple-400" /> Verse Insights
            </h2>
            <div className="space-y-6">
              <div className="flex justify-between items-end">
                <span className="text-slate-400">Category</span>
                <span className="text-white font-bold">{state.category}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-slate-400">Difficulty</span>
                <span className={`font-bold ${
                  state.difficulty === 'Easy' ? 'text-emerald-400' :
                  state.difficulty === 'Medium' ? 'text-amber-400' : 'text-red-400'
                }`}>{state.difficulty}</span>
              </div>
              <div className="flex justify-between items-end">
                <span className="text-slate-400">Questions Solved</span>
                <span className="text-white font-bold">{state.questions.length}</span>
              </div>
            </div>
          </div>

          <button
            onClick={onRestart}
            className="mt-10 group flex items-center justify-center gap-3 bg-white text-slate-900 font-display font-bold py-5 rounded-2xl transition-all hover:bg-cyan-400 hover:scale-[1.02] active:scale-[0.98] shadow-lg"
          >
            <RotateCcw size={24} />
            PLAY AGAIN
            <ChevronRight size={20} className="opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Results;
