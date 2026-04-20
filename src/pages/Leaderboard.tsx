import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Navigate } from "react-router-dom";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Medal, Award } from "lucide-react";
import type { AssessmentResult, User } from "@/types";

const departments = ["All Departments", "Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Electrical", "Chemical"];

interface LeaderboardEntry {
  user: User;
  result: AssessmentResult;
}

function getAllStudentResults(): LeaderboardEntry[] {
  const entries: LeaderboardEntry[] = [];
  const registered: (User & { password: string })[] = JSON.parse(localStorage.getItem("mcq_registered") || "[]");
  const allStudents: User[] = registered.filter((u) => u.role !== "admin");

  for (const student of allStudents) {
    const raw = localStorage.getItem(`mcq_final_${student.id}`);
    if (!raw) continue;
    const result: AssessmentResult = JSON.parse(raw);
    if (result.type === "final" && result.status === "completed") {
      // Recalculate percentage as correct/total * 100
      const correct = result.answers.filter(a => a.isCorrect).length;
      const total = result.answers.length;
      const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
      entries.push({ user: student, result: { ...result, percentage, totalScore: correct, maxScore: total } });
    }
  }

  entries.sort((a, b) => {
    if (b.result.percentage !== a.result.percentage) return b.result.percentage - a.result.percentage;
    return a.result.avgTimePerQuestion - b.result.avgTimePerQuestion;
  });

  return entries;
}

const rankIcon = (rank: number) => {
  if (rank === 1) return <Trophy className="h-5 w-5 text-warning" />;
  if (rank === 2) return <Medal className="h-5 w-5 text-muted-foreground" />;
  if (rank === 3) return <Award className="h-5 w-5 text-amber-700" />;
  return <span className="flex h-5 w-5 items-center justify-center text-sm font-bold text-muted-foreground">{rank}</span>;
};

export default function Leaderboard() {
  const { user, isAuthenticated } = useAuth();
  const [selectedDept, setSelectedDept] = useState("All Departments");

  if (!isAuthenticated || !user) return <Navigate to="/login" />;

  const allEntries = getAllStudentResults();
  const filtered = selectedDept === "All Departments"
    ? allEntries
    : allEntries.filter((e) => e.user.department === selectedDept);

  const levelVariant = (level: string) =>
    level === "advanced" ? "success" as const : level === "intermediate" ? "warning" as const : "destructive" as const;

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Trophy className="h-7 w-7 text-warning" /> Leaderboard
            </h1>
            <p className="mt-1 text-muted-foreground">Student rankings based on final assessment performance</p>
          </div>
          <Select value={selectedDept} onValueChange={setSelectedDept}>
            <SelectTrigger className="w-[220px]">
              <SelectValue placeholder="Filter by department" />
            </SelectTrigger>
            <SelectContent>
              {departments.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Trophy className="mx-auto mb-4 h-12 w-12 text-muted-foreground/30" />
              <p className="text-lg font-medium text-muted-foreground">No results yet</p>
              <p className="text-sm text-muted-foreground/70">Students will appear here after completing their final assessment.</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between text-base">
                Rankings
                <Badge variant="secondary">{filtered.length} students</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="pb-3 pr-4 font-medium text-muted-foreground w-16">Rank</th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">Student</th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">Department</th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">Score</th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">Percentage</th>
                      <th className="pb-3 pr-4 font-medium text-muted-foreground">Level</th>
                      <th className="pb-3 font-medium text-muted-foreground">Avg Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((entry, idx) => {
                      const isCurrentUser = entry.user.id === user.id;
                      return (
                        <tr
                          key={entry.user.id}
                          className={`border-b border-border/50 ${isCurrentUser ? "bg-primary/5" : ""} ${idx < 3 ? "font-medium" : ""}`}
                        >
                          <td className="py-3 pr-4">{rankIcon(idx + 1)}</td>
                          <td className="py-3 pr-4">
                            <div>
                              <span className={isCurrentUser ? "text-primary font-semibold" : ""}>{entry.user.fullName}</span>
                              {isCurrentUser && <Badge variant="outline" className="ml-2 text-xs">You</Badge>}
                              <p className="text-xs text-muted-foreground">{entry.user.registerId}</p>
                            </div>
                          </td>
                          <td className="py-3 pr-4"><Badge variant="outline" className="text-xs">{entry.user.department || "—"}</Badge></td>
                          <td className="py-3 pr-4 font-mono">{entry.result.totalScore}/{entry.result.maxScore}</td>
                          <td className="py-3 pr-4">
                            <span className={`font-bold ${entry.result.percentage >= 70 ? "text-success" : entry.result.percentage >= 40 ? "text-warning" : "text-destructive"}`}>
                              {entry.result.percentage}%
                            </span>
                          </td>
                          <td className="py-3 pr-4"><Badge variant={levelVariant(entry.result.level)} className="capitalize">{entry.result.level}</Badge></td>
                          <td className="py-3 font-mono text-xs">{entry.result.avgTimePerQuestion}s</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
