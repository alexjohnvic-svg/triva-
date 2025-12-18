
import React, { useState } from 'react';
import { Category, Difficulty } from '../types';
import { Sparkles, Trophy, Users, Settings2, PlayCircle } from 'lucide-react';

interface LobbyProps {
  onStart: (category: Category, difficulty: Difficulty, playerNames: string[]) => void;
}

const Lobby: React.FC<LobbyProps> = ({ onStart }) => {
  const [category, setCategory] = useState<Category>(Category.SCIENCE);
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [playerInputs, setPlayerInputs] = useState<string[]>(['Player 1']);

  const addPlayer = () => {
    if (playerInputs.length < 4) {
      setPlayerInputs([...playerInputs, `Player ${playerInputs.length + 1}`]);
    }
  };

  const removePlayer = (index: number) => {
    if (playerInputs.length > 1) {
      setPlayerInputs(playerInputs.filter((_, i) => i !== index));
    }
  };

  const updatePlayerName = (index: number, name: string) => {
    const newNames = [...playerInputs];
    newNames[index] = name;
    setPlayerInputs(newNames);
  };

  const handleStart = () => {
    onStart(category, difficulty, playerInputs.filter(n => n.trim() !== ''));
  };

  const categories = [
    { name: Category.SCIENCE, icon: '🧪', color: 'bg-blue-500' },
    { name: Category.HISTORY, icon: '📜', color: 'bg-amber-500' },
    { name: Category.POP_CULTURE, icon: '🌟', color: 'bg-pink-500' },
    { name: Category.SPORTS, icon: '⚽', color: 'bg-emerald-500' },
  ];

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-center space-y-4">
        <h1 className="text-6xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 drop-shadow-lg">
          TRIVIAVERSE
        </h1>
        <p className="text-slate-400 text-lg">Ignite your intellect with AI-powered trivia challenges</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Category Selection */}
        <section className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-6 rounded-3xl space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-cyan-400 font-bold mb-4">
            <Sparkles size={20} />
            <h2>SELECT CATEGORY</h2>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => (
              <button
                key={cat.name}
                onClick={() => setCategory(cat.name)}
                className={`flex flex-col items-center justify-center p-4 rounded-2xl transition-all duration-300 border-2 ${
                  category === cat.name 
                    ? `${cat.color} border-white scale-105 shadow-lg shadow-black/50` 
                    : 'bg-slate-700/50 border-transparent hover:bg-slate-700 grayscale-[0.5]'
                }`}
              >
                <span className="text-3xl mb-1">{cat.icon}</span>
                <span className="text-xs font-bold text-white">{cat.name}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Difficulty & Settings */}
        <section className="bg-slate-800/50 backdrop-blur-md border border-slate-700 p-6 rounded-3xl space-y-4 shadow-xl">
          <div className="flex items-center gap-2 text-purple-400 font-bold mb-4">
            <Settings2 size={20} />
            <h2>CHALLENGE LEVEL</h2>
          </div>
          <div className="flex flex-col gap-3">
            {Object.values(Difficulty).map((diff) => (
              <button
                key={diff}
                onClick={() => setDifficulty(diff)}
                className={`w-full py-3 px-6 rounded-xl font-bold transition-all ${
                  difficulty === diff
                    ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {diff}
              </button>
            ))}
          </div>
        </section>

        {/* Player Management */}
        <section className="md:col-span-2 bg-slate-800/50 backdrop-blur-md border border-slate-700 p-6 rounded-3xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2 text-emerald-400 font-bold">
              <Users size={20} />
              <h2>PLAYERS (UP TO 4)</h2>
            </div>
            <button 
              onClick={addPlayer}
              disabled={playerInputs.length >= 4}
              className="text-xs bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-600 text-white py-1 px-3 rounded-full transition-colors"
            >
              + Add Player
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {playerInputs.map((name, i) => (
              <div key={i} className="flex gap-2 items-center bg-slate-900/50 p-3 rounded-xl border border-slate-700">
                <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold text-slate-400">
                  {i + 1}
                </div>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => updatePlayerName(i, e.target.value)}
                  className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder-slate-500 font-medium"
                  placeholder="Enter name..."
                />
                {playerInputs.length > 1 && (
                  <button onClick={() => removePlayer(i)} className="text-slate-500 hover:text-red-400">
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>

      <button
        onClick={handleStart}
        className="group relative w-full py-6 rounded-3xl overflow-hidden shadow-2xl transition-transform hover:scale-[1.02] active:scale-[0.98]"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 animate-gradient-x"></div>
        <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors"></div>
        <div className="relative flex items-center justify-center gap-3 text-white font-display text-2xl font-bold tracking-widest">
          <PlayCircle size={32} />
          ENTER THE VERSE
        </div>
      </button>
    </div>
  );
};

export default Lobby;
