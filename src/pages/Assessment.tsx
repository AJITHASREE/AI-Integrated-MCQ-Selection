import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNavigate, useParams, Navigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Clock, ArrowRight, AlertTriangle, CheckCircle2, BookOpen } from "lucide-react";
import { selectPreAssessmentQuestions, selectNextAdaptiveQuestion, calculateResult, getInitialDifficultyFromPreScore } from "@/services/adaptiveEngine";
import type { Question, Answer, AssessmentType, AssessmentResult, DifficultyLevel } from "@/types";
import { toast } from "sonner";

export default function Assessment() {
  const { user, isAuthenticated } = useAuth();
  const { type } = useParams<{ type: string }>();
  const navigate = useNavigate();
  const assessmentType = type as AssessmentType;

  const [phase, setPhase] = useState<"intro" | "test" | "completed">("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [usedIds, setUsedIds] = useState<Set<string>>(new Set());
  const [currentDifficulty, setCurrentDifficulty] = useState<DifficultyLevel>(3);
  const timerRef = useRef<ReturnType<typeof setInterval>>();

  const totalQuestions = assessmentType === "pre" ? 25 : 20;
  const totalTime = totalQuestions * 90;

  const preResultRaw = user ? localStorage.getItem(`mcq_pre_${user.id}`) : null;
  const preResult: AssessmentResult | null = preResultRaw ? JSON.parse(preResultRaw) : null;

  const currentQuestion = questions[currentIdx];
  const studentDepartment = user?.department;

  // Warn on page leave
  useEffect(() => {
    if (phase !== "test") return;
    const handler = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [phase]);

  // Timer
  useEffect(() => {
    if (phase !== "test") return;
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [phase]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (phase === "test" && timeLeft === 0 && answers.length > 0) {
      handleSubmitTest(answers);
    }
  }, [timeLeft]);

  // Auto-save
  useEffect(() => {
    if (phase === "test" && answers.length > 0 && user) {
      localStorage.setItem(`mcq_progress_${user.id}_${assessmentType}`, JSON.stringify({ answers, currentIdx }));
    }
  }, [answers, currentIdx, phase, user, assessmentType]);

  // Auth guards
  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  if (user.role !== "student") return <Navigate to="/admin" />;
  if (assessmentType === "final" && !preResult) return <Navigate to="/dashboard" />;

  const startTest = () => {
    if (assessmentType === "pre") {
      const qs = selectPreAssessmentQuestions(totalQuestions, studentDepartment);
      setQuestions(qs);
      setUsedIds(new Set(qs.map((q) => q.id)));
    } else {
      const initialDifficulty = preResult
        ? getInitialDifficultyFromPreScore(preResult.percentage)
        : 3 as DifficultyLevel;
      setCurrentDifficulty(initialDifficulty);

      // Exclude pre-assessment questions
      const preUsedIds = new Set<string>(preResult ? preResult.answers.map((a) => a.questionId) : []);

      const topicPerf: Record<string, { correct: number; total: number }> = {};
      if (preResult) {
        for (const [t, v] of Object.entries(preResult.topicPerformance)) {
          topicPerf[t] = { correct: v.correct, total: v.total };
        }
      }
      const { question: firstQ, nextDifficulty } = selectNextAdaptiveQuestion([], preUsedIds, topicPerf, initialDifficulty, studentDepartment);
      if (firstQ) {
        preUsedIds.add(firstQ.id);
        setQuestions([firstQ]);
        setUsedIds(preUsedIds);
        setCurrentDifficulty(nextDifficulty);
      } else {
        toast.error("No questions available for your department");
        return;
      }
    }
    setTimeLeft(totalTime);
    setQuestionStartTime(Date.now());
    setPhase("test");
  };

  const handleSelectOption = (idx: number) => setSelectedOption(idx);

  const handleNext = () => {
    if (selectedOption === null) { toast.error("Please select an answer"); return; }
    if (!currentQuestion) return;

    const timeSpent = Math.round((Date.now() - questionStartTime) / 1000);
    const isCorrect = selectedOption === currentQuestion.correctOption;

    const answer: Answer = {
      questionId: currentQuestion.id, selectedOption, isCorrect, timeSpent,
      difficulty: currentQuestion.difficulty, difficultyLevel: currentQuestion.difficultyLevel, topic: currentQuestion.topic,
    };

    const newAnswers = [...answers, answer];
    setAnswers(newAnswers);
    setSelectedOption(null);

    if (newAnswers.length >= totalQuestions) {
      handleSubmitTest(newAnswers);
      return;
    }

    if (assessmentType === "final") {
      const topicPerf: Record<string, { correct: number; total: number }> = {};
      for (const a of newAnswers) {
        if (!topicPerf[a.topic]) topicPerf[a.topic] = { correct: 0, total: 0 };
        topicPerf[a.topic].total++;
        if (a.isCorrect) topicPerf[a.topic].correct++;
      }
      const newUsed = new Set(usedIds);
      const { question: nextQ, nextDifficulty } = selectNextAdaptiveQuestion(newAnswers, newUsed, topicPerf, currentDifficulty, studentDepartment);
      if (nextQ) {
        newUsed.add(nextQ.id);
        setUsedIds(newUsed);
        setQuestions((prev) => [...prev, nextQ]);
        setCurrentDifficulty(nextDifficulty);
      } else {
        // No more questions available — auto-submit with what we have
        toast.info("All available questions answered. Submitting your test.");
        handleSubmitTest(newAnswers);
        return;
      }
    }

    setCurrentIdx((prev) => prev + 1);
    setQuestionStartTime(Date.now());
  };

  const handleSubmitTest = (finalAnswers?: Answer[]) => {
    clearInterval(timerRef.current);
    const ans = finalAnswers || answers;
    const result = calculateResult(ans);
    const assessmentResult: AssessmentResult = {
      id: crypto.randomUUID(),
      userId: user.id,
      type: assessmentType,
      status: "completed",
      answers: ans,
      totalScore: result.correctCount,
      maxScore: result.totalQuestions,
      percentage: result.percentage,
      level: result.level,
      topicPerformance: result.topicPerformance,
      difficultyPerformance: result.difficultyPerformance,
      avgTimePerQuestion: result.avgTimePerQuestion,
      weakTopics: result.weakTopics,
      strongTopics: result.strongTopics,
      completedAt: new Date().toISOString(),
    };

    localStorage.setItem(`mcq_${assessmentType}_${user.id}`, JSON.stringify(assessmentResult));
    localStorage.removeItem(`mcq_progress_${user.id}_${assessmentType}`);

    const history: AssessmentResult[] = JSON.parse(localStorage.getItem(`mcq_history_${user.id}`) || "[]");
    history.push(assessmentResult);
    localStorage.setItem(`mcq_history_${user.id}`, JSON.stringify(history));

    setPhase("completed");

    if (assessmentType === "pre") {
      navigate("/dashboard");
    } else {
      navigate(`/results/${assessmentType}`);
    }
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  if (phase === "intro") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background p-4">
        <Card className="w-full max-w-lg">
          <CardContent className="p-8 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-primary">
              <BookOpen className="h-8 w-8 text-primary-foreground" />
            </div>
            <h1 className="mb-2 text-2xl font-bold">{assessmentType === "pre" ? "Baseline Assessment" : "Adaptive Final Assessment"}</h1>
            <p className="mb-6 text-muted-foreground">
              {assessmentType === "pre"
                ? `${totalQuestions} questions covering aptitude and ${studentDepartment || "engineering"} topics. This helps calibrate your personalized assessment.`
                : `Up to ${totalQuestions} AI-adaptive questions. Difficulty adjusts dynamically (levels 1–5) based on your performance.`}
            </p>
            <div className="mb-6 space-y-2 rounded-lg bg-secondary p-4 text-left text-sm">
              <p className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /> Total time: {Math.ceil(totalTime / 60)} minutes</p>
              <p className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-warning" /> Don't refresh — answers auto-save</p>
              <p className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-success" /> One question at a time</p>
              {studentDepartment && (
                <p className="flex items-center gap-2"><BookOpen className="h-4 w-4 text-primary" /> Department: {studentDepartment}</p>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => navigate("/dashboard")} className="flex-1">Cancel</Button>
              <Button onClick={startTest} className="flex-1 bg-gradient-primary text-primary-foreground hover:opacity-90">
                Start Test <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (phase === "test" && currentQuestion) {
    const progress = ((currentIdx + 1) / totalQuestions) * 100;
    const timeWarning = timeLeft < 120;

    return (
      <div className="min-h-screen bg-background">
        <div className="sticky top-0 z-50 border-b border-border bg-card/95 backdrop-blur-sm">
          <div className="container flex items-center justify-between py-3">
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-muted-foreground">Question {currentIdx + 1}/{totalQuestions}</span>
              <Badge variant={currentQuestion.difficulty === "easy" ? "easy" : currentQuestion.difficulty === "medium" ? "medium" : "hard"}>
                {currentQuestion.difficulty}
              </Badge>
              {assessmentType === "final" && (
                <Badge variant="outline">Level {currentQuestion.difficultyLevel}</Badge>
              )}
              <Badge variant="outline">{currentQuestion.topic}</Badge>
            </div>
            <div className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-mono font-semibold ${timeWarning ? "bg-destructive/10 text-destructive" : "bg-secondary text-foreground"}`}>
              <Clock className="h-4 w-4" />
              {formatTime(timeLeft)}
            </div>
          </div>
          <Progress value={progress} className="h-1 rounded-none" />
        </div>

        <div className="container max-w-3xl py-8">
          <Card className="border-border">
            <CardContent className="p-6 md:p-8">
              <p className="mb-8 text-lg font-medium leading-relaxed">{currentQuestion.text}</p>
              <div className="space-y-3">
                {currentQuestion.options.map((opt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSelectOption(idx)}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 p-4 text-left transition-all ${
                      selectedOption === idx
                        ? "border-primary bg-primary/5 shadow-glow"
                        : "border-border bg-card hover:border-primary/30 hover:bg-secondary/50"
                    }`}
                  >
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold ${
                      selectedOption === idx ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"
                    }`}>
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm">{opt}</span>
                  </button>
                ))}
              </div>
              <div className="mt-8 flex justify-between">
                <Button variant="outline" onClick={() => handleSubmitTest()} className="text-destructive">Submit Test</Button>
                <Button onClick={handleNext} disabled={selectedOption === null} className="bg-gradient-primary text-primary-foreground hover:opacity-90">
                  {currentIdx + 1 >= totalQuestions ? "Submit" : "Next"} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}
