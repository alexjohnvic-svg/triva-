
import React, { useEffect, useState } from 'react';
import { GameState, Player, Question } from '../types';
import { Timer, Zap, Trophy, TrendingUp, Info } from 'lucide-react';

interface GameViewProps {
  state: GameState;
  onAnswer: (index: number) => void;
  onNextTurn: () => void;
}

const GameView: React.FC<GameViewProps> = ({ state, onAnswer, onNextTurn }) => {
  const currentQuestion = state.questions[state.currentQuestionIndex];
  const currentPlayer = state.players[state.currentPlayerIndex];
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  const handleSelect = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    const correct = idx === currentQuestion.correctAnswerIndex;
    setIsCorrect(correct);
    setShowFeedback(true);
    onAnswer(idx);
    
    // Auto advance after showing feedback
    setTimeout(() => {
      setShowFeedback(false);
      setSelectedIdx(null);
      onNextTurn();
    }, 3000);
  };

  if (!currentQuestion) return null;

  return (
    <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-4 gap-6 p-4">
      {/* Sidebar: Leaderboard & Current Player */}
      <aside className="lg:col-span-1 space-y-6">
        <div className="bg-slate-800/80 backdrop-blur-xl border border-slate-700 rounded-3xl p-5 shadow-2xl">
          <div className="flex items-center gap-2 text-cyan-400 font-display font-bold mb-4">
            <Trophy size={18} />
            <span>STANDINGS</span>
          </div>
          <div className="space-y-3">
            {state.players.sort((a, b) => b.score - a.score).map((p, idx) => (
              <div 
                key={p.id} 
                className={`flex items-center justify-between p-3 rounded-2xl transition-all ${
                  p.id === currentPlayer.id ? 'bg-cyan-500/20 border border-cyan-500/50 scale-105' : 'bg-slate-900/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-500">#{idx + 1}</span>
                  <span className="font-bold text-slate-200 truncate max-w-[80px]">{p.name}</span>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-sm font-display font-bold text-white">{p.score}</span>
                  {p.streak > 1 && (
                    <span className="text-[10px] text-orange-400 flex items-center gap-1">
                      <Zap size={10} /> {p.streak}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-900 to-purple-900 rounded-3xl p-5 border border-indigo-500/30 text-white shadow-xl">
          <div className="text-xs uppercase tracking-widest text-indigo-300 font-bold mb-1">Active Turn</div>
          <div className="text-xl font-display font-bold truncate">{currentPlayer.name}</div>
          <div className="mt-4 flex items-center justify-between bg-black/30 p-2 rounded-xl">
            <div className="flex items-center gap-2">
              <TrendingUp size={16} className="text-emerald-400" />
              <span className="text-xs font-bold">Accuracy</span>
            </div>
            <span className="text-sm font-bold">
              {currentPlayer.correctAnswers}/{state.currentQuestionIndex + 1}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Area: Question & Options */}
      <main className="lg:col-span-3 space-y-6">
        <div className="relative overflow-hidden bg-slate-800/40 backdrop-blur-md border border-slate-700 rounded-[2rem] p-8 md:p-12 shadow-2xl min-h-[400px] flex flex-col justify-center">
          {/* Progress Bar */}
          <div className="absolute top-0 left-0 w-full h-2 bg-slate-900">
            <div 
              className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-all duration-500"
              style={{ width: `${(state.currentQuestionIndex / state.questions.length) * 100}%` }}
            />
          </div>

          <div className="flex justify-between items-center mb-8">
            <span className="px-4 py-1 rounded-full bg-slate-700/50 text-slate-300 text-xs font-bold uppercase tracking-widest border border-slate-600">
              Question {state.currentQuestionIndex + 1} / {state.questions.length}
            </span>
            <div className={`flex items-center gap-2 font-display text-2xl font-bold ${state.timeLeft < 5 ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`}>
              <Timer size={24} />
              {state.timeLeft}s
            </div>
          </div>

          <h2 className="text-2xl md:text-3xl font-bold text-white leading-tight mb-10">
            {currentQuestion.text}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedIdx === idx;
              const isCorrectOption = idx === currentQuestion.correctAnswerIndex;
              let btnClass = "bg-slate-700/30 border-slate-600 text-slate-300 hover:bg-slate-700 hover:border-slate-500 hover:scale-[1.01]";
              
              if (showFeedback) {
                if (isCorrectOption) btnClass = "bg-emerald-500 border-emerald-400 text-white scale-[1.02] shadow-lg shadow-emerald-500/20";
                else if (isSelected && !isCorrectOption) btnClass = "bg-red-500 border-red-400 text-white opacity-90";
                else btnClass = "bg-slate-800/50 border-slate-700 text-slate-500 scale-[0.98]";
              } else if (isSelected) {
                btnClass = "bg-cyan-500 border-cyan-400 text-white scale-[1.02] shadow-lg shadow-cyan-500/20";
              }

              return (
                <button
                  key={idx}
                  disabled={selectedIdx !== null}
                  onClick={() => handleSelect(idx)}
                  className={`relative p-5 text-left rounded-2xl border-2 font-semibold transition-all duration-200 group flex items-center gap-4 ${btnClass}`}
                >
                  <div className={`w-8 h-8 flex items-center justify-center rounded-lg text-xs font-bold border-2 transition-colors ${
                    isSelected ? 'bg-white/20 border-white' : 'bg-slate-800 border-slate-600 text-slate-400 group-hover:border-slate-400'
                  }`}>
                    {String.fromCharCode(65 + idx)}
                  </div>
                  {option}
                </button>
              );
            })}
          </div>

          {/* Feedback Area */}
          <div className={`mt-8 overflow-hidden transition-all duration-500 ${showFeedback ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
            <div className={`p-4 rounded-2xl border flex gap-4 ${isCorrect ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-red-500/10 border-red-500/30'}`}>
              <div className={`p-2 rounded-xl h-fit ${isCorrect ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
                {isCorrect ? <Zap size={20} /> : <Info size={20} />}
              </div>
              <div>
                <h4 className={`font-bold mb-1 ${isCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isCorrect ? 'FANTASTIC!' : 'NOT QUITE!'}
                </h4>
                <p className="text-slate-300 text-sm leading-relaxed">
                  {currentQuestion.explanation}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default GameView;
