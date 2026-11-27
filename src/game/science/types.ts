export interface ScienceUnitMeta {
  unitId: number;
  unitTitle: string;
  part: 1 | 2;
  lessons: string[];
  questionCount: 35;
}

export interface ScienceMCQ {
  questionId: string;
  unitId: number;
  unitTitle: string;
  lesson: string;
  question: string;
  options: [string, string, string, string];
  correctAnswer: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface ScienceQuizProgressState {
  selectedUnitIds: number[];
  currentUnitIndex: number;
  unitQueues: Record<number, string[]>;
  unitAskedCount: Record<number, number>;
  askedQuestionIds: string[];
  completedUnitsInCycle: number[];
  cycleNumber: number;
  correctCount: number;
  wrongCount: number;
}
