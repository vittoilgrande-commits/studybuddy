export type StudyMode = "chat" | "voice" | "pdf" | "oral-exam" | "quiz" | "flashcards" | "focus";

export interface StudySessionSnapshot {
  id: string;
  mode: StudyMode;
  materialId: string | null;
  title: string;
  startedAt: string;
  endedAt: string | null;
  masteryDelta: number;
  emotionalSummary: string;
}

export interface StudyQuickAction {
  id: "upload" | "write" | "voice" | "oral-test" | "review";
  label: string;
  href: string;
  voiceHint: string;
}

export const homeQuickActions: StudyQuickAction[] = [
  {
    id: "upload",
    label: "Carica",
    href: "/dashboard/materials/upload",
    voiceHint: "Carichiamo qualcosa da studiare insieme.",
  },
  {
    id: "write",
    label: "Scrivi",
    href: "/dashboard/materials",
    voiceHint: "Scrivimi la domanda e la affrontiamo con calma.",
  },
  {
    id: "voice",
    label: "Voce",
    href: "/dashboard/study/live",
    voiceHint: "Apriamo una sessione parlata.",
  },
  {
    id: "oral-test",
    label: "Test orale",
    href: "/dashboard/games",
    voiceHint: "Ti interrogo come all'esame.",
  },
  {
    id: "review",
    label: "Ripasso",
    href: "/dashboard/materials",
    voiceHint: "Ripassiamo i punti deboli.",
  },
];

