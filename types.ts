
export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard'
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export interface User {
  firstName: string;
  lastName: string;
  currentLevel: Difficulty;
  currentStage: number; // 1, 2, or 3
  progress: {
    [key in Difficulty]: {
      [stage: number]: number; // score percentage
    }
  };
  history: string[]; // List of question texts to prevent repeats
}

export interface ExamSession {
  questions: Question[];
  currentQuestionIndex: number;
  answers: number[];
  violations: number;
  isCompleted: boolean;
  startTime: number;
}
