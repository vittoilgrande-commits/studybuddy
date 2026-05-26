export type QuizDifficulty = "warmup" | "standard" | "exam";

export interface AdaptiveQuizPlan {
  materialId: string;
  difficulty: QuizDifficulty;
  questionCount: number;
  targetWeakTopics: string[];
  pressureMode: boolean;
}

export interface ExamFeedback {
  score: number;
  strengths: string[];
  weakTopics: string[];
  avatarReaction: "celebrating" | "correcting" | "encouraging";
  nextAction: string;
}

