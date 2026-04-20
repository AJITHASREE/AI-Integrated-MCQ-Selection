import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { Navigate, Link } from "react-router-dom";
import Header from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, BarChart3, Brain, Trophy, Pencil, Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { questionBank, topics, departments as questionDepts } from "@/data/questions";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";
import type { User } from "@/types";
import { toast } from "sonner";

const COLORS = ["hsl(217, 91%, 50%)", "hsl(162, 72%, 45%)", "hsl(38, 92%, 50%)", "hsl(280, 65%, 60%)", "hsl(0, 72%, 51%)", "hsl(199, 89%, 48%)", "hsl(152, 69%, 41%)"];

const studentDepts = ["Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Electrical", "Chemical"];

function getRegisteredStudents(): (User & { password: string })[] {
  return JSON.parse(localStorage.getItem("mcq_registered") || "[]").filter((u: any) => u.role !== "admin");
}

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [selectedTopic, setSelectedTopic] = useState<string>("all");
  const [selectedDept, setSelectedDept] = useState<string>("all");
  const [students, setStudents] = useState<(User & { password: string })[]>(getRegisteredStudents);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<User>>({});

  if (!isAuthenticated || !user) return <Navigate to="/login" />;
  if (user.role !== "admin") return <Navigate to="/dashboard" />;

  const filteredQuestions = questionBank.filter((q) => {
    const topicMatch = selectedTopic === "all" || q.topic === selectedTopic;
    const deptMatch = selectedDept === "all" || q.department === selectedDept || q.department === "all";
    return topicMatch && deptMatch;
  });

  const topicDist = topics.map((t) => ({
    topic: t.length > 14 ? t.slice(0, 14) + "…" : t,
    count: questionBank.filter((q) => q.topic === t).length,
  }));

  const diffDist = [
    { name: "Easy", value: questionBank.filter((q) => q.difficulty === "easy").length },
    { name: "Medium", value: questionBank.filter((q) => q.difficulty === "medium").length },
    { name: "Hard", value: questionBank.filter((q) => q.difficulty === "hard").length },
  ];

  const startEdit = (s: User & { password: string }) => {
    setEditingId(s.id);
    setEditForm({ fullName: s.fullName, email: s.email, department: s.department, collegeName: s.collegeName, registerId: s.registerId, phone: s.phone, yearOfStudy: s.yearOfStudy, section: s.section });
  };

  const saveEdit = (id: string) => {
    const all = JSON.parse(localStorage.getItem("mcq_registered") || "[]");
    const idx = all.findIndex((u: any) => u.id === id);
    if (idx >= 0) {
      all[idx] = { ...all[idx], ...editForm };
      localStorage.setItem("mcq_registered", JSON.stringify(all));
      setStudents(all.filter((u: any) => u.role !== "admin"));
      toast.success("Student updated");
    }
    setEditingId(null);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage questions, students, and analytics.</p>
          </div>
          <Button asChild className="bg-gradient-primary text-primary-foreground hover:opacity-90">
            <Link to="/leaderboard"><Trophy className="mr-2 h-4 w-4" /> Leaderboard</Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10"><BookOpen className="h-5 w-5 text-primary" /></div>
              <div><p className="text-xs text-muted-foreground">Total Questions</p><p className="text-2xl font-bold">{questionBank.length}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10"><Brain className="h-5 w-5 text-accent" /></div>
              <div><p className="text-xs text-muted-foreground">Topics</p><p className="text-2xl font-bold">{topics.length}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-info/10"><Users className="h-5 w-5 text-info" /></div>
              <div><p className="text-xs text-muted-foreground">Registered Students</p><p className="text-2xl font-bold">{students.length}</p></div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-success/10"><BarChart3 className="h-5 w-5 text-success" /></div>
              <div><p className="text-xs text-muted-foreground">Departments</p><p className="text-2xl font-bold">{questionDepts.length}</p></div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="questions" className="space-y-6">
          <TabsList>
            <TabsTrigger value="questions">Question Bank</TabsTrigger>
            <TabsTrigger value="students">Students</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="analytics">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader><CardTitle className="text-base">Questions by Topic</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={topicDist}>
                      <XAxis dataKey="topic" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="count" fill="hsl(217, 91%, 50%)" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle className="text-base">Difficulty Distribution</CardTitle></CardHeader>
                <CardContent className="flex justify-center">
                  <ResponsiveContainer width="100%" height={250}>
                    <PieChart>
                      <Pie data={diffDist} cx="50%" cy="50%" innerRadius={50} outerRadius={90} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                        {diffDist.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="questions">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span>Question Bank</span>
                  <div className="flex items-center gap-3">
                    <Select value={selectedDept} onValueChange={setSelectedDept}>
                      <SelectTrigger className="w-[180px]"><SelectValue placeholder="Department" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Departments</SelectItem>
                        {questionDepts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                      <SelectTrigger className="w-[200px]"><SelectValue placeholder="Filter by topic" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Topics</SelectItem>
                        {topics.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Badge variant="secondary">{filteredQuestions.length} questions</Badge>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0 bg-card">
                      <tr className="border-b border-border text-left">
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Question</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Dept</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Topic</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Difficulty</th>
                        <th className="pb-3 pr-4 font-medium text-muted-foreground">Level</th>
                        <th className="pb-3 font-medium text-muted-foreground">Score</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredQuestions.map((q) => (
                        <tr key={q.id} className="border-b border-border/50">
                          <td className="max-w-xs truncate py-3 pr-4">{q.text}</td>
                          <td className="py-3 pr-4"><Badge variant="outline" className="text-xs">{q.department === "all" ? "All" : q.department}</Badge></td>
                          <td className="py-3 pr-4"><Badge variant="outline" className="text-xs">{q.topic}</Badge></td>
                          <td className="py-3 pr-4"><Badge variant={q.difficulty}>{q.difficulty}</Badge></td>
                          <td className="py-3 pr-4 font-mono text-xs">{q.difficultyLevel}</td>
                          <td className="py-3 font-mono text-xs">{q.discriminationScore.toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="students">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base">
                  <span>Registered Students</span>
                  <Badge variant="secondary">{students.length} students</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {students.length === 0 ? (
                  <p className="py-8 text-center text-muted-foreground">No students registered yet.</p>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-border text-left">
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">Name</th>
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">Email</th>
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">Phone</th>
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">Reg. ID</th>
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">Department</th>
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">College</th>
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">Year</th>
                          <th className="pb-3 pr-3 font-medium text-muted-foreground">Section</th>
                          <th className="pb-3 font-medium text-muted-foreground">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((s) => (
                          <tr key={s.id} className="border-b border-border/50">
                            {editingId === s.id ? (
                              <>
                                <td className="py-2 pr-3"><Input value={editForm.fullName || ""} onChange={(e) => setEditForm(p => ({...p, fullName: e.target.value}))} className="h-8 text-xs" /></td>
                                <td className="py-2 pr-3"><Input value={editForm.email || ""} onChange={(e) => setEditForm(p => ({...p, email: e.target.value}))} className="h-8 text-xs" /></td>
                                <td className="py-2 pr-3"><Input value={editForm.phone || ""} onChange={(e) => setEditForm(p => ({...p, phone: e.target.value}))} className="h-8 text-xs" /></td>
                                <td className="py-2 pr-3"><Input value={editForm.registerId || ""} onChange={(e) => setEditForm(p => ({...p, registerId: e.target.value}))} className="h-8 text-xs" /></td>
                                <td className="py-2 pr-3">
                                  <Select value={editForm.department || ""} onValueChange={(v) => setEditForm(p => ({...p, department: v}))}>
                                    <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                                    <SelectContent>{studentDepts.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                                  </Select>
                                </td>
                                <td className="py-2 pr-3"><Input value={editForm.collegeName || ""} onChange={(e) => setEditForm(p => ({...p, collegeName: e.target.value}))} className="h-8 text-xs" /></td>
                                <td className="py-2 pr-3"><Input type="number" value={editForm.yearOfStudy || ""} onChange={(e) => setEditForm(p => ({...p, yearOfStudy: parseInt(e.target.value)}))} className="h-8 w-16 text-xs" /></td>
                                <td className="py-2 pr-3"><Input value={editForm.section || ""} onChange={(e) => setEditForm(p => ({...p, section: e.target.value}))} className="h-8 w-16 text-xs" /></td>
                                <td className="py-2">
                                  <div className="flex gap-1">
                                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => saveEdit(s.id)}><Save className="h-3.5 w-3.5 text-success" /></Button>
                                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => setEditingId(null)}><X className="h-3.5 w-3.5 text-destructive" /></Button>
                                  </div>
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="py-3 pr-3 font-medium">{s.fullName}</td>
                                <td className="py-3 pr-3 text-muted-foreground">{s.email}</td>
                                <td className="py-3 pr-3 text-muted-foreground">{s.phone || "—"}</td>
                                <td className="py-3 pr-3">{s.registerId || "—"}</td>
                                <td className="py-3 pr-3"><Badge variant="outline" className="text-xs">{s.department || "—"}</Badge></td>
                                <td className="py-3 pr-3 text-muted-foreground">{s.collegeName || "—"}</td>
                                <td className="py-3 pr-3">{s.yearOfStudy || "—"}</td>
                                <td className="py-3 pr-3">{s.section || "—"}</td>
                                <td className="py-3">
                                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => startEdit(s)}><Pencil className="h-3.5 w-3.5" /></Button>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
