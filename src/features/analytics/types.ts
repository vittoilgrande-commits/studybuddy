export interface ProgressInsight {
  id: string;
  title: string;
  body: string;
  tone: "encouraging" | "focused" | "celebratory" | "corrective";
  metricDelta: number;
}

export interface FocusAnalytics {
  totalMinutes: number;
  sessionsCompleted: number;
  weeklyGoalMinutes: number;
  streakDays: number;
}

