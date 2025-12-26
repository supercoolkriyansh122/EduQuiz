
export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export type AnswerStatus = 'correct' | 'incorrect' | 'skipped';

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  hints: string[];
}

export interface Chapter {
  id: string;
  title: string;
  description: string;
  icon: string;
  questions: Record<Difficulty, Question[]>;
}

export enum GameState {
  HOME = 'HOME',
  DIFFICULTY_SELECT = 'DIFFICULTY_SELECT',
  QUIZ = 'QUIZ',
  RESULTS = 'RESULTS'
}
