import { useAuth } from "@/context/AuthContext";
import { Link, Navigate } from "react-router-dom";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen, Trophy, Target, TrendingUp, Clock, ArrowRight,
  CheckCircle2, XCircle, User
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from "recharts";
import type { AssessmentResult } from "@/types";

export default function StudentDashboard() {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  if (user.role !== "student") return <Navigate to="/admin" />;

  // Pre-assessment is internal only — check if taken but never display results
  const preResult: AssessmentResult | null = JSON.parse(localStorage.getItem(`mcq_pre_${user.id}`) || "null");
  const preCompleted = preResult?.status === "completed" || preResult !== null;

  // Only show final assessment results (assessment_type = 'final' AND status = 'completed')
  const finalResult: AssessmentResult | null = (() => {
    const raw = localStorage.getItem(`mcq_final_${user.id}`);
    if (!raw) return null;
    const parsed: AssessmentResult = JSON.parse(raw);
    return parsed.type === "final" && parsed.status === "completed" ? parsed : null;
  })();

  const correctCount = (r: AssessmentResult) => r.answers.filter((a) => a.isCorrect).length;
  const totalQ = (r: AssessmentResult) => r.answers.length;

  const topicData = finalResult
    ? Object.entries(finalResult.topicPerformance).map(([topic, v]) => ({ topic: topic.length > 12 ? topic.slice(0, 12) + "…" : topic, score: v.percentage }))
    : [];

  const radarData = finalResult
    ? Object.entries(finalResult.topicPerformance).map(([topic, v]) => ({ subject: topic.length > 10 ? topic.slice(0, 10) + "…" : topic, A: v.percentage, fullMark: 100 }))
    : [];

  const levelVariant = (level: string) => level === "advanced" ? "success" as const : level === "intermediate" ? "warning" as const : "destructive" as const;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user.fullName.split(" ")[0]}!</h1>
            <p className="mt-1 text-muted-foreground">Track your progress and take adaptive assessments.</p>
          </div>
          <Button asChild variant="outline">
            <Link to="/leaderboard"><Trophy className="mr-2 h-4 w-4" /> Leaderboard</Link>
          </Button>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-5">
          <Card><CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10"><User className="h-5 w-5 text-primary" /></div>
            <div><p className="text-xs text-muted-foreground">Student ID</p><p className="font-semibold">{user.registerId || "—"}</p></div>
          </CardContent></Card>
          <Card><CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10"><BookOpen className="h-5 w-5 text-accent" /></div>
            <div><p className="text-xs text-muted-foreground">Department</p><p className="font-semibold">{user.department || "—"}</p></div>
          </CardContent></Card>
          <Card><CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10"><CheckCircle2 className="h-5 w-5 text-success" /></div>
            <div><p className="text-xs text-muted-foreground">Baseline</p><p className="font-semibold">{preCompleted ? "Completed" : "Not taken"}</p></div>
          </CardContent></Card>
          <Card><CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10"><Target className="h-5 w-5 text-info" /></div>
            <div><p className="text-xs text-muted-foreground">Final Assessment</p><p className="font-semibold">{finalResult ? `${finalResult.percentage}%` : "Not taken"}</p></div>
          </CardContent></Card>
          <Card><CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-warning/10"><Trophy className="h-5 w-5 text-warning" /></div>
            <div><p className="text-xs text-muted-foreground">Level</p><p className="font-semibold capitalize">{finalResult?.level || "—"}</p></div>
          </CardContent></Card>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-2">
          {!preCompleted ? (
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
              <CardHeader><CardTitle className="flex items-center gap-2"><BookOpen className="h-5 w-5 text-primary" /> Baseline Assessment</CardTitle></CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">Take the baseline assessment to calibrate your personalized adaptive test. 25 questions covering multiple domains.</p>
                <Button asChild className="bg-gradient-primary text-primary-foreground hover:opacity-90">
                  <Link to="/assessment/pre">Start Baseline Assessment <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-success/20 bg-success/5">
              <CardHeader><CardTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-success" /> Baseline Complete</CardTitle></CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">Your baseline assessment has been recorded. Your adaptive final assessment is now calibrated to your performance.</p>
              </CardContent>
            </Card>
          )}

          {preCompleted && !finalResult ? (
            <Card className="border-primary/20 bg-gradient-to-br from-info/5 to-transparent">
              <CardHeader><CardTitle className="flex items-center gap-2"><Target className="h-5 w-5 text-info" /> Adaptive Final Assessment</CardTitle></CardHeader>
              <CardContent>
                <p className="mb-4 text-sm text-muted-foreground">AI adapts questions with 5 difficulty levels based on your real-time performance.</p>
                <Button asChild className="bg-gradient-primary text-primary-foreground hover:opacity-90">
                  <Link to="/assessment/final">Start Final Assessment <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
              </CardContent>
            </Card>
          ) : finalResult ? (
            <Card className="border-info/20 bg-info/5">
              <CardHeader><CardTitle className="flex items-center gap-2"><Trophy className="h-5 w-5 text-info" /> Final Assessment Complete</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-center gap-4">
                  <div className="text-3xl font-bold text-info">{finalResult.percentage}%</div>
                  <div>
                    <Badge variant={levelVariant(finalResult.level)} className="capitalize">{finalResult.level}</Badge>
                    <p className="mt-1 text-sm text-muted-foreground">{correctCount(finalResult)}/{totalQ(finalResult)} correct</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-border bg-secondary/30">
              <CardHeader><CardTitle className="flex items-center gap-2 text-muted-foreground"><Clock className="h-5 w-5" /> Final Assessment Locked</CardTitle></CardHeader>
              <CardContent><p className="text-sm text-muted-foreground">Complete the baseline assessment first to unlock the adaptive final assessment.</p></CardContent>
            </Card>
          )}
        </div>

        {finalResult && (
          <>
            <h2 className="mb-4 text-xl font-bold">Performance Analytics</h2>
            <div className="mb-8 grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="text-base">Topic Performance</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={topicData}>
                      <XAxis dataKey="topic" tick={{ fontSize: 11 }} angle={-15} textAnchor="end" height={50} />
                      <YAxis domain={[0, 100]} />
                      <Tooltip />
                      <Bar dataKey="score" fill="hsl(217, 91%, 50%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">Knowledge Radar</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={radarData}>
                      <PolarGrid />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                      <PolarRadiusAxis domain={[0, 100]} />
                      <Radar dataKey="A" stroke="hsl(217, 91%, 50%)" fill="hsl(217, 91%, 50%)" fillOpacity={0.3} />
                    </RadarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-base"><XCircle className="h-4 w-4 text-destructive" /> Weak Areas</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {finalResult.weakTopics.length > 0 ? finalResult.weakTopics.map((t) => (
                    <div key={t} className="flex items-center justify-between rounded-lg bg-destructive/5 px-3 py-2">
                      <span className="text-sm">{t}</span>
                      <span className="text-xs text-destructive">{finalResult.topicPerformance[t]?.percentage}%</span>
                    </div>
                  )) : <p className="text-sm text-muted-foreground">No weak areas identified!</p>}
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4 text-success" /> Strong Areas</CardTitle></CardHeader>
                <CardContent className="space-y-2">
                  {finalResult.strongTopics.length > 0 ? finalResult.strongTopics.map((t) => (
                    <div key={t} className="flex items-center justify-between rounded-lg bg-success/5 px-3 py-2">
                      <span className="text-sm">{t}</span>
                      <span className="text-xs text-success">{finalResult.topicPerformance[t]?.percentage}%</span>
                    </div>
                  )) : <p className="text-sm text-muted-foreground">Keep improving to build strong areas!</p>}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
