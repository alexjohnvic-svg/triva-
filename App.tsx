
import React, { useReducer, useEffect, useCallback } from 'react';
import { GameState, GameAction, Category, Difficulty, Question, Player } from './types';
import Lobby from './components/Lobby';
import GameView from './components/GameView';
import Results from './components/Results';
import { generateQuestions } from './services/geminiService';
import { Trophy, Sparkles } from 'lucide-react';

const TIMER_SECONDS = 15;

const initialState: GameState = {
  status: 'LOBBY',
  category: Category.SCIENCE,
  difficulty: Difficulty.EASY,
  players: [],
  questions: [],
  currentQuestionIndex: 0,
  currentPlayerIndex: 0,
  timeLeft: TIMER_SECONDS,
  leaderboard: []
};

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'START_GAME':
      const newPlayers: Player[] = action.playerNames.map((name, i) => ({
        id: `p-${i}`,
        name,
        score: 0,
        streak: 0,
        maxStreak: 0,
        correctAnswers: 0
      }));
      return {
        ...initialState,
        status: 'LOADING',
        category: action.category,
        difficulty: action.difficulty,
        players: newPlayers
      };

    case 'SET_QUESTIONS':
      return { ...state, status: 'PLAYING', questions: action.questions };

    case 'TICK_TIMER':
      if (state.timeLeft <= 0) return state;
      return { ...state, timeLeft: state.timeLeft - 1 };

    case 'ANSWER_QUESTION':
      const player = state.players[state.currentPlayerIndex];
      const question = state.questions[state.currentQuestionIndex];
      const isCorrect = action.optionIndex === question.correctAnswerIndex;
      
      const difficultyMultipliers = {
        [Difficulty.EASY]: 100,
        [Difficulty.MEDIUM]: 250,
        [Difficulty.HARD]: 500
      };

      const points = isCorrect 
        ? Math.floor(difficultyMultipliers[state.difficulty] * (1 + (player.streak * 0.1)) * (state.timeLeft / TIMER_SECONDS + 0.5))
        : 0;

      const updatedPlayers = state.players.map((p, idx) => {
        if (idx === state.currentPlayerIndex) {
          const newStreak = isCorrect ? p.streak + 1 : 0;
          return {
            ...p,
            score: p.score + points,
            streak: newStreak,
            maxStreak: Math.max(p.maxStreak, newStreak),
            correctAnswers: isCorrect ? p.correctAnswers + 1 : p.correctAnswers
          };
        }
        return p;
      });

      return {
        ...state,
        players: updatedPlayers,
        timeLeft: 0 // Stop timer after answer
      };

    case 'NEXT_TURN':
      const nextPlayerIdx = (state.currentPlayerIndex + 1) % state.players.length;
      let nextQuestionIdx = state.currentQuestionIndex;
      let nextStatus = state.status;

      // Only move to next question after all players have answered the current one
      if (nextPlayerIdx === 0) {
        nextQuestionIdx += 1;
      }

      if (nextQuestionIdx >= state.questions.length) {
        nextStatus = 'FINISHED';
      }

      return {
        ...state,
        status: nextStatus,
        currentPlayerIndex: nextPlayerIdx,
        currentQuestionIndex: nextQuestionIdx,
        timeLeft: TIMER_SECONDS
      };

    case 'RESTART':
      return { ...initialState };

    default:
      return state;
  }
}

export default function App() {
  const [state, dispatch] = useReducer(gameReducer, initialState);

  // Load questions when state becomes LOADING
  useEffect(() => {
    if (state.status === 'LOADING') {
      const fetchQuestions = async () => {
        const questions = await generateQuestions(state.category, state.difficulty);
        dispatch({ type: 'SET_QUESTIONS', questions });
      };
      fetchQuestions();
    }
  }, [state.status, state.category, state.difficulty]);

  // Timer logic
  useEffect(() => {
    let timer: any;
    if (state.status === 'PLAYING' && state.timeLeft > 0) {
      timer = setInterval(() => {
        dispatch({ type: 'TICK_TIMER' });
      }, 1000);
    } else if (state.timeLeft === 0 && state.status === 'PLAYING') {
      // Handle timeout (act as if wrong answer selected - index -1)
      // We don't want to auto-dispatch NEXT_TURN instantly so they see the result
      // But we need a way to mark it. For now, the GameView handles advancement.
    }
    return () => clearInterval(timer);
  }, [state.status, state.timeLeft]);

  const handleStartGame = (category: Category, difficulty: Difficulty, playerNames: string[]) => {
    dispatch({ type: 'START_GAME', category, difficulty, playerNames });
  };

  const handleAnswer = (index: number) => {
    dispatch({ type: 'ANSWER_QUESTION', optionIndex: index });
  };

  const handleNextTurn = () => {
    dispatch({ type: 'NEXT_TURN' });
  };

  const handleRestart = () => {
    dispatch({ type: 'RESTART' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 overflow-hidden relative">
      {/* 3D-ish Background Decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 -left-20 w-96 h-96 bg-cyan-500/10 blur-[120px] rounded-full animate-pulse"></div>
        <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-purple-500/10 blur-[120px] rounded-full animate-pulse delay-700"></div>
        <div className="absolute top-0 right-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10"></div>
      </div>

      {/* Navigation Header */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 border-b border-slate-800 backdrop-blur-md bg-slate-950/50">
        <div className="flex items-center gap-2 group cursor-pointer" onClick={handleRestart}>
          <div className="w-10 h-10 bg-gradient-to-br from-cyan-400 to-purple-600 rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
            <Sparkles className="text-white" size={24} />
          </div>
          <span className="text-2xl font-display font-bold tracking-tight text-white group-hover:text-cyan-400 transition-colors">TriviaVerse</span>
        </div>
        
        <div className="flex items-center gap-6">
          <button className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors">
            <Trophy size={20} />
            <span className="text-sm font-bold">Hall of Fame</span>
          </button>
        </div>
      </nav>

      <main className="relative z-10 container mx-auto py-10 min-h-[calc(100vh-88px)] flex flex-col justify-center">
        {state.status === 'LOBBY' && <Lobby onStart={handleStartGame} />}
        
        {state.status === 'LOADING' && (
          <div className="text-center space-y-8 animate-pulse">
            <div className="relative inline-block">
              <div className="w-24 h-24 border-8 border-cyan-500/20 border-t-cyan-500 rounded-full animate-spin"></div>
              <Sparkles className="absolute inset-0 m-auto text-cyan-400" size={32} />
            </div>
            <div className="space-y-2">
              <h2 className="text-3xl font-display font-bold text-white">GENERTING UNIVERSE...</h2>
              <p className="text-slate-400">Gemini AI is crafting your bespoke trivia experience.</p>
            </div>
          </div>
        )}

        {state.status === 'PLAYING' && (
          <GameView 
            state={state} 
            onAnswer={handleAnswer} 
            onNextTurn={handleNextTurn} 
          />
        )}

        {state.status === 'FINISHED' && (
          <Results state={state} onRestart={handleRestart} />
        )}
      </main>

      {/* Persistent Footer */}
      <footer className="relative z-10 py-6 text-center text-slate-500 text-xs border-t border-slate-900 bg-slate-950/80 backdrop-blur-md">
        Powered by Gemini AI • React 18 & Tailwind CSS • © 2024 TriviaVerse
      </footer>
    </div>
  );
}
