import type { Question, Answer, Difficulty, DifficultyLevel, StudentLevel } from "@/types";
import { questionBank } from "@/data/questions";

const DIFFICULTY_WEIGHT: Record<Difficulty, number> = { easy: 1, medium: 2, hard: 3 };

function clampLevel(level: number): DifficultyLevel {
  return Math.max(1, Math.min(5, Math.round(level))) as DifficultyLevel;
}

export function classifyLevel(percentage: number): StudentLevel {
  if (percentage >= 70) return "advanced";
  if (percentage >= 40) return "intermediate";
  return "beginner";
}

export function getInitialDifficultyFromPreScore(percentage: number): DifficultyLevel {
  if (percentage >= 70) return 4;
  if (percentage >= 50) return 3;
  if (percentage >= 30) return 2;
  return 1;
}

/** Get questions available for a specific department (dept-specific + "all") */
function getQuestionsForDepartment(department?: string): Question[] {
  if (!department) return questionBank;
  return questionBank.filter((q) => q.department === "all" || q.department === department);
}

export function selectPreAssessmentQuestions(count: number = 25, department?: string): Question[] {
  const pool = getQuestionsForDepartment(department);
  const perDifficulty = Math.ceil(count / 3);
  const byDifficulty: Record<Difficulty, Question[]> = { easy: [], medium: [], hard: [] };

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  for (const q of shuffled) {
    if (byDifficulty[q.difficulty].length < perDifficulty) {
      byDifficulty[q.difficulty].push(q);
    }
  }

  const selected = [...byDifficulty.easy, ...byDifficulty.medium, ...byDifficulty.hard].slice(0, count);
  return selected.sort(() => Math.random() - 0.5);
}

export function selectNextAdaptiveQuestion(
  answers: Answer[],
  usedQuestionIds: Set<string>,
  topicPerformance: Record<string, { correct: number; total: number }>,
  currentDifficultyLevel: DifficultyLevel,
  department?: string
): { question: Question | null; nextDifficulty: DifficultyLevel } {
  const lastAnswer = answers[answers.length - 1];
  let targetLevel: DifficultyLevel = currentDifficultyLevel;

  if (lastAnswer) {
    if (lastAnswer.isCorrect) {
      targetLevel = clampLevel(currentDifficultyLevel + 1);
    } else {
      targetLevel = clampLevel(currentDifficultyLevel - 1);
    }
  }

  const weakTopics: string[] = [];
  for (const [topic, perf] of Object.entries(topicPerformance)) {
    if (perf.total > 0 && perf.correct / perf.total < 0.5) {
      weakTopics.push(topic);
    }
  }

  const pool = getQuestionsForDepartment(department);
  const available = pool.filter((q) => !usedQuestionIds.has(q.id));
  if (available.length === 0) return { question: null, nextDifficulty: targetLevel };

  const scored = available.map((q) => {
    let score = 0;
    const levelDist = Math.abs(q.difficultyLevel - targetLevel);
    score += (4 - levelDist) * 30;
    if (weakTopics.includes(q.topic)) score += 25;
    score += Math.max(0, 10 - q.timesAsked) * 2;
    score += q.discriminationScore * 15;
    const topicAnswers = answers.filter((a) => a.topic === q.topic).length;
    score += Math.max(0, 5 - topicAnswers) * 5;
    score += Math.random() * 10;
    return { question: q, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return { question: scored[0]?.question || null, nextDifficulty: targetLevel };
}

export function calculateResult(answers: Answer[]) {
  const correct = answers.filter((a) => a.isCorrect).length;
  const total = answers.length;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;

  const topicPerformance: Record<string, { correct: number; total: number; percentage: number }> = {};
  const difficultyPerformance: Record<Difficulty, { correct: number; total: number; percentage: number }> = {
    easy: { correct: 0, total: 0, percentage: 0 },
    medium: { correct: 0, total: 0, percentage: 0 },
    hard: { correct: 0, total: 0, percentage: 0 },
  };

  for (const a of answers) {
    if (!topicPerformance[a.topic]) topicPerformance[a.topic] = { correct: 0, total: 0, percentage: 0 };
    topicPerformance[a.topic].total++;
    if (a.isCorrect) topicPerformance[a.topic].correct++;
    difficultyPerformance[a.difficulty].total++;
    if (a.isCorrect) difficultyPerformance[a.difficulty].correct++;
  }

  for (const t of Object.values(topicPerformance)) {
    t.percentage = t.total > 0 ? Math.round((t.correct / t.total) * 100) : 0;
  }
  for (const d of Object.values(difficultyPerformance)) {
    d.percentage = d.total > 0 ? Math.round((d.correct / d.total) * 100) : 0;
  }

  const avgTime = answers.length > 0 ? Math.round(answers.reduce((s, a) => s + a.timeSpent, 0) / answers.length) : 0;
  const weakTopics = Object.entries(topicPerformance).filter(([, v]) => v.percentage < 50).map(([k]) => k);
  const strongTopics = Object.entries(topicPerformance).filter(([, v]) => v.percentage >= 70).map(([k]) => k);

  return {
    totalScore: correct,
    correctCount: correct,
    totalQuestions: total,
    percentage,
    level: classifyLevel(percentage),
    topicPerformance,
    difficultyPerformance,
    avgTimePerQuestion: avgTime,
    weakTopics,
    strongTopics,
  };
}
