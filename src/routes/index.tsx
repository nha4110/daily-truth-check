import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Flame,
  Lightbulb,
  Moon,
  Rocket,
  ScrollText,
  Sun,
  X,
} from "lucide-react";
import { quizzes, todayQuiz, type DailyQuiz, type Question } from "@/lib/quizData";
import { MODES, coachHint, type GameMode } from "@/lib/gameModes";
import { usePlayer, XP_PER_CORRECT } from "@/lib/player";
import { buildShareCard, copyShareCard } from "@/lib/shareCard";
import { AuthDialog } from "@/components/AuthDialog";
import { PlayerBar, FreezeBadge, StatsModal } from "@/components/PlayerBar";
import { CalendarArchive } from "@/components/CalendarArchive";
import { Discussion } from "@/components/Discussion";
import { SpotDeepfakeQuiz } from "@/components/SpotDeepfakeQuiz";
import { SpeedVerificationQuiz } from "@/components/SpeedVerificationQuiz";
import { HeadlineFixerQuiz } from "@/components/HeadlineFixerQuiz";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MIL Quest — Daily Media Literacy Trivia" },
      {
        name: "description",
        content:
          "A 60-second daily quest that trains you to spot clickbait, deepfakes and unverified sources — with XP, streaks and links to the original articles.",
      },
      { property: "og:title", content: "MIL Quest — Daily Media Literacy Trivia" },
      {
        property: "og:description",
        content:
          "Four game modes on media bias, deepfakes and source verification. Build a streak, verify at the source.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type View = "home" | "quiz" | "result" | "summary";

function Index() {
  const player = usePlayer();
  const [mode, setMode] = useState<GameMode>("daily");
  const [view, setView] = useState<View>("home");
  const [quiz, setQuiz] = useState<DailyQuiz>(todayQuiz);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  const [dark, setDark] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [summary, setSummary] = useState({ correct: 0, total: 0, modeLabel: "Daily Drill" });
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const stored = window.localStorage.getItem("mil-quest-theme");
    setDark(stored === "dark" || (!stored && window.matchMedia("(prefers-color-scheme: dark)").matches));
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const question: Question = quiz.questions[index]!;
  const score = useMemo(
    () => answers.filter((a, i) => a !== null && a === quiz.questions[i]?.correctIndex).length,
    [answers, quiz],
  );
  const isLast = index === quiz.questions.length - 1;
  const doneToday = player.completions.some(
    (c) => c.quest_date === player.todayKey && c.mode === "daily",
  );
  const completedDates = player.completions.map((c) => c.quest_date);

  function startDaily(next: DailyQuiz) {
    setQuiz(next);
    setIndex(0);
    setAnswers([]);
    setSelected(null);
    setHint(false);
    setView("quiz");
  }

  function launch() {
    if (mode === "daily") startDaily(todayQuiz);
    else setView("quiz");
  }

  async function finishRun(correct: number, total: number, forMode: GameMode) {
    const label = MODES.find((m) => m.id === forMode)?.label ?? "Daily Drill";
    setSummary({ correct, total, modeLabel: label });
    setCopied(false);
    setView("summary");
    if (player.session) {
      await player.recordRun({
        questDate: forMode === "daily" ? quiz.date : player.todayKey,
        mode: forMode,
        correct,
        total,
      });
    }
  }

  function lockIn(choice: number) {
    setSelected(choice);
    setAnswers((prev) => {
      const copy = [...prev];
      copy[index] = choice;
      return copy;
    });
    setView("result");
  }

  function advance() {
    if (!isLast) {
      setIndex(index + 1);
      setSelected(null);
      setHint(false);
      setView("quiz");
      return;
    }
    const finalScore =
      score + (selected !== null && selected === question.correctIndex && answers[index] === null ? 1 : 0);
    void finishRun(finalScore, quiz.questions.length, "daily");
  }

  async function shareRun() {
    const ok = await copyShareCard(
      buildShareCard({
        questNumber: quizzes.length,
        correct: summary.correct,
        total: summary.total,
        streak: player.streak,
        modeLabel: summary.modeLabel,
      }),
    );
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  const discussion = (
    <Discussion
      questDate={mode === "daily" ? quiz.date : player.todayKey}
      mode={mode}
      canPost={!!player.session}
      onRequireAuth={() => setAuthOpen(true)}
    />
  );

  return (
    <div className="paper min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 px-4 py-3 sm:gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid size-9 shrink-0 place-items-center rounded-md bg-ink text-ink-foreground">
              <ScrollText className="size-4" />
            </span>
            <span className="truncate font-display text-base font-extrabold tracking-tight sm:text-lg">
              MIL Quest
            </span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span
              className={cn(
                "flex shrink-0 items-center gap-1.5 rounded-full border border-border px-2.5 py-1.5 text-sm font-semibold sm:px-3",
                player.streak > 0 ? "bg-primary/12 text-primary" : "text-muted-foreground",
              )}
            >
              <Flame className={cn("size-4", player.streak > 0 && "animate-streak")} />
              {player.streak}
            </span>
            {player.profile && <FreezeBadge freezes={player.profile.freezes} />}
            <button
              onClick={() => setDark((d) => {
                window.localStorage.setItem("mil-quest-theme", d ? "light" : "dark");
                return !d;
              })}
              aria-label="Toggle dark mode"
              className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
            {player.profile ? (
              <PlayerBar profile={player.profile} onOpenStats={() => setStatsOpen(true)} />
            ) : (
              <button
                onClick={() => setAuthOpen(true)}
                className="shrink-0 whitespace-nowrap rounded-full bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground sm:px-4"
              >
                Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-8">
        {view === "home" && (
          <HomeView
            mode={mode}
            onMode={setMode}
            doneToday={doneToday}
            streak={player.streak}
            accuracy={player.accuracy}
            xp={player.profile?.xp ?? 0}
            onStart={launch}
            completedDates={completedDates}
            today={player.todayKey}
            onPickDate={(date) => {
              const q = quizzes.find((x) => x.date === date);
              if (q) {
                setMode("daily");
                startDaily(q);
              }
            }}
          />
        )}

        {view === "quiz" && mode === "daily" && (
          <section className="animate-pop-in">
            <ProgressHeader
              index={index}
              total={quiz.questions.length}
              title={quiz.title}
              onBack={() => setView("home")}
            />
            <article className="mt-6 rounded-xl border border-border bg-card p-5 shadow-sm">
              <p className="eyebrow text-muted-foreground">The artifact</p>
              <p className="mt-3 border-l-2 border-primary pl-4 text-[0.95rem] leading-relaxed text-card-foreground">
                {question.context}
              </p>
            </article>
            <h2 className="mt-7 text-xl font-bold sm:text-2xl">{question.question}</h2>
            <div className="mt-4 grid gap-2.5">
              {question.options.map((opt, i) => (
                <button
                  key={opt}
                  onClick={() => lockIn(i)}
                  className="group flex items-start gap-3 rounded-xl border border-border bg-card p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                >
                  <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-secondary font-mono text-xs font-medium text-secondary-foreground group-hover:bg-primary group-hover:text-primary-foreground">
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="text-sm leading-relaxed sm:text-[0.95rem]">{opt}</span>
                </button>
              ))}
            </div>
            <button
              onClick={() => setHint(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <Lightbulb className="size-4" /> Coach hint
            </button>
            {hint && (
              <p className="mt-3 rounded-xl border border-dashed border-border bg-accent/40 p-4 text-sm leading-relaxed">
                {coachHint(question.question)}
              </p>
            )}
          </section>
        )}

        {view === "quiz" && mode === "deepfake" && (
          <SpotDeepfakeQuiz
            onExit={() => setView("home")}
            onFinish={(c, t) => void finishRun(c, t, "deepfake")}
            renderBelow={discussion}
          />
        )}

        {view === "quiz" && mode === "speed" && (
          <SpeedVerificationQuiz
            onExit={() => setView("home")}
            onFinish={(c, t) => void finishRun(c, t, "speed")}
          />
        )}

        {view === "quiz" && mode === "fixer" && (
          <HeadlineFixerQuiz
            onExit={() => setView("home")}
            onFinish={(c, t) => void finishRun(c, t, "fixer")}
            renderBelow={discussion}
          />
        )}

        {view === "result" && selected !== null && (
          <ResultView
            question={question}
            selected={selected}
            isLast={isLast}
            index={index}
            total={quiz.questions.length}
            score={score}
            onNext={advance}
            below={discussion}
          />
        )}

        {view === "summary" && (
          <section className="animate-pop-in text-center">
            <p className="eyebrow text-primary">{summary.modeLabel} complete</p>
            <p className="mt-4 font-display text-6xl font-extrabold">
              {summary.correct}
              <span className="text-2xl text-muted-foreground">/{summary.total}</span>
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              {player.session
                ? `+${summary.correct * XP_PER_CORRECT} XP banked · ${player.streak} day streak`
                : "Sign in to bank XP and keep your streak alive."}
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                onClick={shareRun}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
              >
                {copied ? <Check className="size-5" /> : <Copy className="size-5" />}
                {copied ? "Copied!" : "Copy share card"}
              </button>
              <button
                onClick={() => setView("home")}
                className="rounded-xl border border-border px-6 py-4 text-base font-semibold transition-colors hover:bg-secondary"
              >
                Back to home
              </button>
            </div>

            {!player.session && (
              <button
                onClick={() => setAuthOpen(true)}
                className="mt-4 text-sm font-medium text-primary hover:underline"
              >
                Create a free account
              </button>
            )}

            <div className="mt-8 text-left">{discussion}</div>
          </section>
        )}
      </main>

      <footer className="border-t border-border py-6 text-center">
        <p className="eyebrow text-muted-foreground">Always verify at the original source</p>
      </footer>

      {authOpen && <AuthDialog onClose={() => setAuthOpen(false)} />}
      {statsOpen && player.profile && (
        <StatsModal
          profile={player.profile}
          completions={player.completions}
          streak={player.streak}
          accuracy={player.accuracy}
          onClose={() => setStatsOpen(false)}
          onSignOut={() => {
            void player.signOut();
            setStatsOpen(false);
          }}
        />
      )}
    </div>
  );
}

function ProgressHeader({
  index,
  total,
  title,
  onBack,
}: {
  index: number;
  total: number;
  title: string;
  onBack: () => void;
}) {
  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Exit
        </button>
        <p className="eyebrow text-muted-foreground">
          Question {index + 1} of {total}
        </p>
      </div>
      <p className="mt-3 text-sm font-medium text-muted-foreground">{title}</p>
      <div className="mt-2 flex gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className={cn(
              "h-1.5 flex-1 rounded-full transition-colors",
              i <= index ? "bg-primary" : "bg-border",
            )}
          />
        ))}
      </div>
    </div>
  );
}

function HomeView({
  mode,
  onMode,
  doneToday,
  streak,
  accuracy,
  xp,
  onStart,
  completedDates,
  today,
  onPickDate,
}: {
  mode: GameMode;
  onMode: (m: GameMode) => void;
  doneToday: boolean;
  streak: number;
  accuracy: number;
  xp: number;
  onStart: () => void;
  completedDates: string[];
  today: string;
  onPickDate: (date: string) => void;
}) {
  const active = MODES.find((m) => m.id === mode)!;
  return (
    <div className="animate-pop-in">
      <p className="eyebrow text-primary">Today&apos;s media literacy challenge</p>
      <section className="mt-4 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="bg-ink p-6 text-ink-foreground sm:p-8">
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">
            {mode === "daily" ? todayQuiz.title : active.label}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed opacity-80">
            {mode === "daily" ? todayQuiz.blurb : active.tagline}
          </p>
        </div>

        <div className="grid gap-2 border-b border-border p-4 sm:grid-cols-4">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => onMode(m.id)}
              className={cn(
                "rounded-xl border p-3 text-left transition-colors",
                m.id === mode
                  ? "border-primary bg-primary/10"
                  : "border-border hover:bg-secondary",
              )}
            >
              <span className="block text-sm font-semibold">{m.label}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{m.tagline}</span>
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:p-8">
          <button
            onClick={onStart}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Rocket className="size-5" />
            {mode === "daily" && doneToday ? "Replay today's quest" : `Start ${active.label}`}
          </button>
          <div className="text-sm text-muted-foreground sm:w-40">
            {mode === "daily" && doneToday ? (
              <span className="flex items-center gap-1.5 font-medium text-success">
                <Check className="size-4" /> Completed today
              </span>
            ) : (
              <span>{active.tagline}</span>
            )}
          </div>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Current streak" value={`${streak}`} />
        <Stat label="Accuracy" value={`${accuracy}%`} />
        <Stat label="Total XP" value={`${xp}`} />
      </div>

      <div className="mt-10">
        <CalendarArchive
          completedDates={completedDates}
          availableDates={quizzes.map((q) => q.date)}
          today={today}
          onPick={onPickDate}
        />
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className="font-display text-2xl font-extrabold">{value}</p>
      <p className="eyebrow mt-1 text-muted-foreground">{label}</p>
    </div>
  );
}

function ResultView({
  question,
  selected,
  isLast,
  index,
  total,
  score,
  onNext,
  below,
}: {
  question: Question;
  selected: number;
  isLast: boolean;
  index: number;
  total: number;
  score: number;
  onNext: () => void;
  below: React.ReactNode;
}) {
  const correct = selected === question.correctIndex;
  return (
    <section className="animate-pop-in">
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold",
            correct ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground",
          )}
        >
          {correct ? <Check className="size-4" /> : <X className="size-4" />}
          {correct ? "Nailed it" : "Not quite"}
        </span>
        <p className="eyebrow text-muted-foreground">
          {score} / {index + 1} correct
        </p>
      </div>

      <h2 className="mt-5 text-xl font-bold">{question.question}</h2>
      <div className="mt-4 grid gap-2.5">
        {question.options.map((opt, i) => {
          const isAnswer = i === question.correctIndex;
          const isPicked = i === selected;
          return (
            <div
              key={opt}
              className={cn(
                "flex items-start gap-3 rounded-xl border p-4 text-sm leading-relaxed",
                isAnswer && "border-success bg-success/10",
                !isAnswer && isPicked && "border-destructive bg-destructive/10",
                !isAnswer && !isPicked && "border-border bg-card opacity-60",
              )}
            >
              <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-md bg-secondary font-mono text-xs text-secondary-foreground">
                {String.fromCharCode(65 + i)}
              </span>
              <span>{opt}</span>
              {isAnswer && <Check className="ml-auto size-4 shrink-0 text-success" />}
              {!isAnswer && isPicked && <X className="ml-auto size-4 shrink-0 text-destructive" />}
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-xl border border-border bg-accent/40 p-5">
        <p className="eyebrow text-accent-foreground">Why this matters</p>
        <p className="mt-2.5 text-sm leading-relaxed">{question.explanation}</p>
      </div>

      <div className="mt-4 rounded-xl border border-dashed border-border bg-card p-5">
        <p className="eyebrow text-muted-foreground">Verify at the source</p>
        <ul className="mt-3 space-y-2">
          {question.sources.map((s) => (
            <li key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"
              >
                {s.label} <ExternalLink className="size-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      {below}

      <button
        onClick={onNext}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
      >
        {isLast ? "Complete quest" : `Next question (${index + 2} of ${total})`}
        <ArrowRight className="size-5" />
      </button>
    </section>
  );
}
