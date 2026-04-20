export type UserRole = "student" | "admin";
export type Difficulty = "easy" | "medium" | "hard";
export type DifficultyLevel = 1 | 2 | 3 | 4 | 5;
export type StudentLevel = "beginner" | "intermediate" | "advanced";
export type AssessmentType = "pre" | "final";
export type AssessmentStatus = "not_started" | "in_progress" | "completed";

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  registerId?: string;
  collegeName?: string;
  department?: string;
  yearOfStudy?: number;
  section?: string;
  phone?: string;
  createdAt: string;
}

export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOption: number;
  topic: string;
  department: string; // "all" for shared questions, or specific department name
  difficulty: Difficulty;
  difficultyLevel: DifficultyLevel;
  discriminationScore: number;
  timesAsked: number;
  explanation?: string;
  tags?: string[];
}

export interface Answer {
  questionId: string;
  selectedOption: number | null;
  isCorrect: boolean;
  timeSpent: number; // seconds
  difficulty: Difficulty;
  difficultyLevel: DifficultyLevel;
  topic: string;
}

export interface AssessmentResult {
  id: string;
  userId: string;
  type: AssessmentType;
  status: AssessmentStatus;
  answers: Answer[];
  totalScore: number;
  maxScore: number;
  percentage: number;
  level: StudentLevel;
  topicPerformance: Record<string, { correct: number; total: number; percentage: number }>;
  difficultyPerformance: Record<Difficulty, { correct: number; total: number; percentage: number }>;
  avgTimePerQuestion: number;
  weakTopics: string[];
  strongTopics: string[];
  completedAt: string;
}

export interface TopicPerf {
  topic: string;
  correct: number;
  total: number;
  percentage: number;
}
