import { createAdminClient } from "@/lib/supabase/admin";

const XP_PER_LEVEL = 200;

export const GAME_CATALOG = [
  {
    id: "focus-sprint",
    name: "Focus Sprint",
    requirement: 50,
    reward: "Fast recall drills",
  },
  {
    id: "recall-rush",
    name: "Recall Rush",
    requirement: 70,
    reward: "Timed weak-topic review",
  },
  {
    id: "exam-boss",
    name: "Exam Boss",
    requirement: 85,
    reward: "High-pressure oral exam prep",
  },
] as const;

export type GameId = (typeof GAME_CATALOG)[number]["id"];

export interface ProgressionSummary {
  level: number;
  xp: number;
  xpForNextLevel: number;
  levelProgress: number;
  masteryScore: number;
  averageQuizScore: number;
  oralExamScore: number;
  flashcardMastery: number;
  attemptsCount: number;
  oralAttemptsCount: number;
  flashcardsCount: number;
  studySessionsCount: number;
  liveSessionsCount: number;
  focusMinutes: number;
  totalStudyMinutes: number;
  unlockedGames: GameId[];
  weakTopics: string[];
}

interface ScoredAttempt {
  score: number;
  weak_topics: string[] | null;
}

interface FlashcardProgress {
  mastery: number;
  topic: string | null;
}

interface StudySessionProgress {
  type: string;
  started_at: string;
  ended_at: string | null;
}

function average(values: number[]) {
  return values.length > 0 ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : 0;
}

function clampScore(value: number) {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function buildWeakTopics(quizAttempts: ScoredAttempt[], oralAttempts: ScoredAttempt[], flashcards: FlashcardProgress[]) {
  const fromAttempts = [...quizAttempts, ...oralAttempts].flatMap((attempt) => attempt.weak_topics ?? []);
  const fromCards = flashcards.filter((card) => card.mastery <= 2 && card.topic).map((card) => card.topic as string);
  return Array.from(new Set([...fromAttempts, ...fromCards].map((topic) => topic.trim()).filter(Boolean))).slice(0, 8);
}

export async function calculateProgression(userId: string): Promise<ProgressionSummary> {
  const supabase = createAdminClient();
  const [{ data: quizAttempts }, { data: oralAttempts }, { data: flashcards }, { data: sessions }] = await Promise.all([
    supabase
      .from("quiz_attempts")
      .select("score,weak_topics")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("oral_exam_attempts")
      .select("score,weak_topics")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("flashcards")
      .select("mastery,topic")
      .eq("user_id", userId),
    supabase
      .from("sessions")
      .select("type,started_at,ended_at")
      .eq("user_id", userId)
      .order("started_at", { ascending: false })
      .limit(200),
  ]);

  const safeQuizAttempts = (quizAttempts ?? []) as ScoredAttempt[];
  const safeOralAttempts = (oralAttempts ?? []) as ScoredAttempt[];
  const safeFlashcards = (flashcards ?? []) as FlashcardProgress[];
  const safeSessions = (sessions ?? []) as StudySessionProgress[];
  const averageQuizScore = average(safeQuizAttempts.map((attempt) => attempt.score));
  const oralExamScore = average(safeOralAttempts.map((attempt) => attempt.score));
  const flashcardMastery =
    safeFlashcards.length > 0
      ? clampScore((safeFlashcards.reduce((sum, card) => sum + card.mastery, 0) / (safeFlashcards.length * 5)) * 100)
      : 0;
  const activeScores = [averageQuizScore, oralExamScore, flashcardMastery].filter((score) => score > 0);
  const masteryScore = activeScores.length > 0 ? average(activeScores) : 0;
  const totalStudyMinutes = safeSessions.reduce((sum, session) => sum + sessionDurationMinutes(session), 0);
  const focusMinutes = safeSessions
    .filter((session) => session.type === "focus")
    .reduce((sum, session) => sum + sessionDurationMinutes(session), 0);
  const liveSessionsCount = safeSessions.filter((session) => session.type === "live").length;
  const xp =
    safeQuizAttempts.length * 40 +
    safeOralAttempts.length * 60 +
    safeFlashcards.reduce((sum, card) => sum + card.mastery * 6, 0) +
    totalStudyMinutes +
    focusMinutes +
    liveSessionsCount * 25 +
    masteryScore;
  const levelRemainder = xp % XP_PER_LEVEL;
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const levelProgress = Math.round((levelRemainder / XP_PER_LEVEL) * 100);
  const unlockedGames = GAME_CATALOG.filter((game) => masteryScore >= game.requirement).map((game) => game.id);

  return {
    level,
    xp,
    xpForNextLevel: XP_PER_LEVEL - levelRemainder,
    levelProgress,
    masteryScore,
    averageQuizScore,
    oralExamScore,
    flashcardMastery,
    attemptsCount: safeQuizAttempts.length,
    oralAttemptsCount: safeOralAttempts.length,
    flashcardsCount: safeFlashcards.length,
    studySessionsCount: safeSessions.length,
    liveSessionsCount,
    focusMinutes,
    totalStudyMinutes,
    unlockedGames,
    weakTopics: buildWeakTopics(safeQuizAttempts, safeOralAttempts, safeFlashcards),
  };
}

function sessionDurationMinutes(session: StudySessionProgress) {
  if (!session.ended_at) {
    return 0;
  }

  const started = Date.parse(session.started_at);
  const ended = Date.parse(session.ended_at);

  if (!Number.isFinite(started) || !Number.isFinite(ended) || ended <= started) {
    return 0;
  }

  return Math.max(1, Math.min(240, Math.round((ended - started) / 60_000)));
}

export async function syncProgression(userId: string) {
  const summary = await calculateProgression(userId);
  const supabase = createAdminClient();
  const { error } = await supabase.from("progression_state").upsert(
    {
      user_id: userId,
      level: summary.level,
      xp: summary.xp,
      mastery_score: summary.masteryScore,
      unlocked_games: summary.unlockedGames,
      weak_topics: summary.weakTopics,
    },
    { onConflict: "user_id" },
  );

  if (error) {
    throw new Error(error.message);
  }

  return summary;
}
