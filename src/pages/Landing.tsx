import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BookOpen, Brain, BarChart3, Shield, ArrowRight, Zap, Target, Users } from "lucide-react";
import Header from "@/components/Header";

const features = [
  { icon: Brain, title: "AI-Adaptive Engine", desc: "Questions adapt in real-time based on your performance, speed, and knowledge gaps." },
  { icon: Target, title: "Precision Assessment", desc: "AICTE/PARAKH-aligned evaluation covering multiple engineering domains with difficulty scaling." },
  { icon: BarChart3, title: "Deep Analytics", desc: "Topic-wise performance breakdown, weak area identification, and improvement tracking." },
  { icon: Shield, title: "Fair & Balanced", desc: "Anti-repetition logic, discrimination scoring, and balanced topic coverage for reliable results." },
];

const stats = [
  { value: "32+", label: "Question Bank" },
  { value: "7", label: "Engineering Topics" },
  { value: "3", label: "Difficulty Levels" },
  { value: "AI", label: "Powered" },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero" />
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 25% 50%, hsl(217 91% 50% / 0.15) 0%, transparent 50%), radial-gradient(circle at 75% 50%, hsl(162 72% 45% / 0.1) 0%, transparent 50%)" }} />
        <div className="container relative z-10 flex flex-col items-center py-24 text-center md:py-36">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-1.5 text-sm text-primary-foreground/80">
            <Zap className="h-3.5 w-3.5" />
            AICTE / PARAKH Aligned Assessment
          </div>
          <h1 className="mb-6 max-w-4xl text-4xl font-extrabold leading-tight tracking-tight text-primary-foreground md:text-6xl">
            AI-Powered Adaptive{" "}
            <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
              MCQ Assessment
            </span>{" "}
            for Engineers
          </h1>
          <p className="mb-10 max-w-2xl text-lg text-primary-foreground/60 md:text-xl">
            Experience next-generation assessment that adapts to your knowledge level in real-time. 
            Pre-assess, adapt, improve — powered by intelligent question selection.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" asChild className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
              <Link to="/register">
                Start Assessment <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild className="border-primary-foreground/40 text-primary-foreground hover:bg-primary-foreground/10">
              <Link to="/login">Sign In</Link>
            </Button>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-12">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-extrabold text-primary-foreground">{s.value}</div>
                <div className="mt-1 text-sm text-primary-foreground/50">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="container py-20">
        <div className="mb-12 text-center">
          <h2 className="mb-3 text-3xl font-bold text-foreground">Intelligent Assessment Platform</h2>
          <p className="mx-auto max-w-2xl text-muted-foreground">
            Built for engineering colleges — combines adaptive learning algorithms with comprehensive analytics.
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div key={f.title} className="group rounded-xl border border-border bg-card p-6 transition-all hover:border-primary/30 hover:shadow-lg">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 transition-colors group-hover:bg-primary/20">
                <f.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="mb-2 text-lg font-semibold text-card-foreground">{f.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it Works */}
      <section className="border-t border-border bg-secondary/30 py-20">
        <div className="container">
          <h2 className="mb-12 text-center text-3xl font-bold">How It Works</h2>
          <div className="mx-auto grid max-w-3xl gap-8 md:grid-cols-3">
            {[
              { step: "01", title: "Pre-Assessment", desc: "Take a baseline test covering all engineering topics to gauge your starting level." },
              { step: "02", title: "Adaptive Test", desc: "AI selects your next question based on answers, speed, and weak areas." },
              { step: "03", title: "Get Insights", desc: "Detailed analytics showing strengths, weaknesses, and improvement paths." },
            ].map((s) => (
              <div key={s.step} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-primary text-xl font-bold text-primary-foreground">
                  {s.step}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{s.title}</h3>
                <p className="text-sm text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container py-20 text-center">
        <div className="mx-auto max-w-2xl rounded-2xl bg-gradient-hero p-12">
          <Users className="mx-auto mb-4 h-10 w-10 text-primary-foreground/60" />
          <h2 className="mb-3 text-2xl font-bold text-primary-foreground">Ready to Test Your Knowledge?</h2>
          <p className="mb-6 text-primary-foreground/60">Join engineering students taking smarter, adaptive assessments.</p>
          <Button size="lg" asChild className="bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-90">
            <Link to="/register">Create Account <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container flex flex-col items-center justify-between gap-4 md:flex-row">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            <span className="font-semibold">AdaptMCQ</span>
          </div>
          <p className="text-sm text-muted-foreground">© 2026 AdaptMCQ — AI-Based Adaptive Assessment Platform</p>
        </div>
      </footer>
    </div>
  );
}
