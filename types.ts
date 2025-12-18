
export enum Category {
  SCIENCE = 'Science',
  HISTORY = 'History',
  POP_CULTURE = 'Pop Culture',
  SPORTS = 'Sports'
}

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
  explanation: string;
  category: Category;
  difficulty: Difficulty;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  streak: number;
  maxStreak: number;
  correctAnswers: number;
}

export interface GameState {
  status: 'LOBBY' | 'LOADING' | 'PLAYING' | 'FINISHED';
  category: Category;
  difficulty: Difficulty;
  players: Player[];
  questions: Question[];
  currentQuestionIndex: number;
  currentPlayerIndex: number;
  timeLeft: number;
  leaderboard: LeaderboardEntry[];
}

export interface LeaderboardEntry {
  name: string;
  score: number;
  category: Category;
  difficulty: Difficulty;
  date: string;
}

export type GameAction =
  | { type: 'START_GAME'; category: Category; difficulty: Difficulty; playerNames: string[] }
  | { type: 'SET_QUESTIONS'; questions: Question[] }
  | { type: 'ANSWER_QUESTION'; optionIndex: number }
  | { type: 'TICK_TIMER' }
  | { type: 'NEXT_TURN' }
  | { type: 'RESTART' }
  | { type: 'LOAD_LEADERBOARD'; entries: LeaderboardEntry[] };
