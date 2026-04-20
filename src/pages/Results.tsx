import { useAuth } from "@/context/AuthContext";
import { useParams, Navigate, Link } from "react-router-dom";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Trophy, Target, Clock, CheckCircle2, XCircle, ArrowRight, TrendingUp, Home
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import type { AssessmentResult } from "@/types";

const COLORS = ["hsl(152, 69%, 41%)", "hsl(0, 72%, 51%)"];

export default function Results() {
  const { user, isAuthenticated } = useAuth();
  const { type } = useParams<{ type: string }>();

  if (!isAuthenticated || !user) return <Navigate to="/login" />;

  // Only allow viewing final assessment results
  if (type === "pre") return <Navigate to="/dashboard" />;

  const raw = localStorage.getItem(`mcq_${type}_${user.id}`);
  if (!raw) return <Navigate to="/dashboard" />;

  const result: AssessmentResult = JSON.parse(raw);
  // Ensure we only show completed final results
  if (result.type !== "final" || result.status !== "completed") return <Navigate to="/dashboard" />;

  const correctCount = result.answers.filter((a) => a.isCorrect).length;
  const wrongCount = result.answers.filter((a) => !a.isCorrect).length;

  const pieData = [
    { name: "Correct", value: correctCount },
    { name: "Wrong", value: wrongCount },
  ];

  const topicBarData = Object.entries(result.topicPerformance).map(([topic, v]) => ({
    topic: topic.length > 14 ? topic.slice(0, 14) + "…" : topic,
    correct: v.correct,
    wrong: v.total - v.correct,
  }));

  const diffData = Object.entries(result.difficultyPerformance).map(([d, v]) => ({
    difficulty: d.charAt(0).toUpperCase() + d.slice(1),
    percentage: v.percentage,
    total: v.total,
  }));

  const radarData = Object.entries(result.topicPerformance).map(([t, v]) => ({
    subject: t.length > 10 ? t.slice(0, 10) + "…" : t,
    score: v.percentage,
    fullMark: 100,
  }));

  const levelVariant = result.level === "advanced" ? "success" as const : result.level === "intermediate" ? "warning" as const : "destructive" as const;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container max-w-5xl py-8">
        <div className="mb-8 rounded-2xl bg-gradient-hero p-8 text-center text-primary-foreground">
          <Trophy className="mx-auto mb-4 h-12 w-12 text-warning" />
          <h1 className="mb-1 text-3xl font-bold">Final Assessment Results</h1>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-8">
            <div>
              <div className="text-5xl font-extrabold">{result.percentage}%</div>
              <div className="mt-1 text-sm text-primary-foreground/60">Score</div>
            </div>
            <div className="hidden h-16 w-px bg-primary-foreground/20 sm:block" />
            <div>
              <div className="text-5xl font-extrabold">{correctCount}/{result.answers.length}</div>
              <div className="mt-1 text-sm text-primary-foreground/60">Correct</div>
            </div>
            <div className="hidden h-16 w-px bg-primary-foreground/20 sm:block" />
            <div>
              <Badge variant={levelVariant} className="text-base capitalize px-4 py-1">{result.level}</Badge>
              <div className="mt-1 text-sm text-primary-foreground/60">Level</div>
            </div>
          </div>
        </div>

        <div className="mb-6 grid gap-4 md:grid-cols-4">
          {[
            { icon: CheckCircle2, label: "Correct", value: correctCount, color: "text-success" },
            { icon: XCircle, label: "Wrong", value: wrongCount, color: "text-destructive" },
            { icon: Clock, label: "Avg Time", value: `${result.avgTimePerQuestion}s`, color: "text-info" },
            { icon: Target, label: "Questions", value: result.answers.length, color: "text-primary" },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="flex items-center gap-3 p-4">
                <s.icon className={`h-5 w-5 ${s.color}`} />
                <div><p className="text-xs text-muted-foreground">{s.label}</p><p className="text-lg font-bold">{s.value}</p></div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mb-6 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Score Distribution</CardTitle></CardHeader>
            <CardContent className="flex justify-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Knowledge Radar</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10 }} />
                  <PolarRadiusAxis domain={[0, 100]} />
                  <Radar dataKey="score" stroke="hsl(217, 91%, 50%)" fill="hsl(217, 91%, 50%)" fillOpacity={0.3} />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <div className="mb-6 grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base">Topic Breakdown</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={topicBarData}>
                  <XAxis dataKey="topic" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="correct" stackId="a" fill="hsl(152, 69%, 41%)" />
                  <Bar dataKey="wrong" stackId="a" fill="hsl(0, 72%, 51%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">Difficulty Performance</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {diffData.map((d) => (
                  <div key={d.difficulty}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span className="font-medium">{d.difficulty}</span>
                      <span className="text-muted-foreground">{d.percentage}% ({d.total} questions)</span>
                    </div>
                    <div className="h-3 rounded-full bg-secondary">
                      <div className="h-full rounded-full bg-gradient-primary transition-all" style={{ width: `${d.percentage}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mb-8 grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><XCircle className="h-4 w-4 text-destructive" /> Areas to Improve</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {result.weakTopics.length > 0 ? result.weakTopics.map((t) => (
                <div key={t} className="flex items-center justify-between rounded-lg bg-destructive/5 px-3 py-2 text-sm">
                  <span>{t}</span>
                  <Badge variant="destructive" className="text-xs">{result.topicPerformance[t]?.percentage}%</Badge>
                </div>
              )) : <p className="text-sm text-muted-foreground">No major weak areas!</p>}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="flex items-center gap-2 text-base"><TrendingUp className="h-4 w-4 text-success" /> Strong Areas</CardTitle></CardHeader>
            <CardContent className="space-y-2">
              {result.strongTopics.length > 0 ? result.strongTopics.map((t) => (
                <div key={t} className="flex items-center justify-between rounded-lg bg-success/5 px-3 py-2 text-sm">
                  <span>{t}</span>
                  <Badge variant="success" className="text-xs">{result.topicPerformance[t]?.percentage}%</Badge>
                </div>
              )) : <p className="text-sm text-muted-foreground">Keep working to build strengths!</p>}
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center gap-3">
          <Button variant="outline" asChild><Link to="/dashboard"><Home className="mr-2 h-4 w-4" /> Dashboard</Link></Button>
        </div>
      </main>
    </div>
  );
}
