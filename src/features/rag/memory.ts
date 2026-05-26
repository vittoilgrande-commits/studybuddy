export interface StudyMemorySnapshot {
  learnerName: string | null;
  studyGoal: string | null;
  currentWeakTopics: string[];
  masteryScore: number;
  lastMaterialTitle: string | null;
}

export function formatMemoryForPrompt(memory: StudyMemorySnapshot) {
  const weakTopics =
    memory.currentWeakTopics.length > 0 ? memory.currentWeakTopics.join(", ") : "No weak topics detected yet.";

  return [
    "Learner memory:",
    `- Name: ${memory.learnerName ?? "Unknown"}`,
    `- Goal: ${memory.studyGoal ?? "Not set"}`,
    `- Current mastery: ${memory.masteryScore}%`,
    `- Weak topics: ${weakTopics}`,
    `- Last material: ${memory.lastMaterialTitle ?? "None"}`,
  ].join("\n");
}

