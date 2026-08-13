import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ExternalLink,
  Flame,
  Moon,
  Rocket,
  ScrollText,
  Share2,
  Sun,
  X,
} from "lucide-react";
import { archive, formatQuizDate, quizzes, todayQuiz, type DailyQuiz } from "@/lib/quizData";
import {
  completeToday,
  displayStreak,
  loadProgress,
  todayKey,
  type Progress,
} from "@/lib/streak";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MIL Quest — Daily Media Literacy Trivia" },
      {
        name: "description",
        content:
          "A 60-second daily quest that trains you to spot clickbait, deepfakes and unverified sources — with AI analysis and links to the original articles.",
      },
      { property: "og:title", content: "MIL Quest — Daily Media Literacy Trivia" },
      {
        property: "og:description",
        content:
          "Three questions a day on media bias, deepfakes and source verification. Build a streak, verify at the source.",
      },
    ],
  }),
  component: Index,
});

type View = "home" | "quiz" | "result";

function Index() {
  const [view, setView] = useState<View>("home");
  const [quiz, setQuiz] = useState<DailyQuiz>(todayQuiz);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [progress, setProgress] = useState<Progress>({
    currentStreak: 0,
    bestStreak: 0,
    lastCompletedDate: null,
    completedDates: [],
  });
  const [dark, setDark] = useState(false);
  const [shared, setShared] = useState(false);

  useEffect(() => {
    setProgress(loadProgress());
    const prefersDark =
      window.localStorage.getItem("mil-quest-theme") === "dark" ||
      (!window.localStorage.getItem("mil-quest-theme") &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    setDark(prefersDark);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const streak = displayStreak(progress);
  const doneToday = progress.lastCompletedDate === todayKey();
  const question = quiz.questions[index]!;
  const score = useMemo(
    () => answers.filter((a, i) => a !== null && a === quiz.questions[i]?.correctIndex).length,
    [answers, quiz],
  );
  const isLast = index === quiz.questions.length - 1;

  function startQuiz(next: DailyQuiz) {
    setQuiz(next);
    setIndex(0);
    setAnswers([]);
    setSelected(null);
    setView("quiz");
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
      setView("quiz");
      return;
    }
    if (quiz.date === todayQuiz.date) setProgress((p) => completeToday(p));
    setView("home");
  }

  function toggleTheme() {
    setDark((d) => {
      window.localStorage.setItem("mil-quest-theme", d ? "light" : "dark");
      return !d;
    });
  }

  async function share() {
    const text = `I'm on a ${streak}-day media literacy streak on MIL Quest 🔥`;
    try {
      if (navigator.share) await navigator.share({ title: "MIL Quest", text });
      else await navigator.clipboard.writeText(`${text} ${window.location.href}`);
      setShared(true);
      setTimeout(() => setShared(false), 1800);
    } catch {
      /* dismissed */
    }
  }

  return (
    <div className="paper min-h-screen bg-background">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid size-9 place-items-center rounded-md bg-ink text-ink-foreground">
              <ScrollText className="size-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight">MIL Quest</span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <span
              className={cn(
                "flex items-center gap-1.5 rounded-full border border-border px-3 py-1.5 text-sm font-semibold",
                streak > 0 ? "bg-primary/12 text-primary" : "text-muted-foreground",
              )}
            >
              <Flame className={cn("size-4", streak > 0 && "animate-streak")} />
              {streak} day{streak === 1 ? "" : "s"}
            </span>
            <button
              onClick={share}
              aria-label="Share your streak"
              className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {shared ? <Check className="size-4 text-success" /> : <Share2 className="size-4" />}
            </button>
            <button
              onClick={toggleTheme}
              aria-label="Toggle dark mode"
              className="grid size-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 pb-20 pt-8">
        {view === "home" && (
          <HomeView
            streak={streak}
            doneToday={doneToday}
            best={progress.bestStreak}
            onStart={() => startQuiz(todayQuiz)}
            onReview={startQuiz}
          />
        )}

        {view === "quiz" && (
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
          </section>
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
          />
        )}
      </main>

      <footer className="border-t border-border py-6 text-center">
        <p className="eyebrow text-muted-foreground">Always verify at the original source</p>
      </footer>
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
  streak,
  doneToday,
  best,
  onStart,
  onReview,
}: {
  streak: number;
  doneToday: boolean;
  best: number;
  onStart: () => void;
  onReview: (quiz: DailyQuiz) => void;
}) {
  return (
    <div className="animate-pop-in">
      <p className="eyebrow text-primary">Today&apos;s media literacy challenge</p>
      <section className="mt-4 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="bg-ink p-6 text-ink-foreground sm:p-8">
          <h1 className="text-3xl font-extrabold leading-tight sm:text-4xl">{todayQuiz.title}</h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed opacity-80">{todayQuiz.blurb}</p>
        </div>
        <div className="flex flex-col gap-3 p-6 sm:flex-row sm:items-center sm:p-8">
          <button
            onClick={onStart}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 active:translate-y-0"
          >
            <Rocket className="size-5" />
            {doneToday ? "Replay today's quest" : "Start today's quest"}
          </button>
          <div className="text-sm text-muted-foreground sm:w-40">
            {doneToday ? (
              <span className="flex items-center gap-1.5 font-medium text-success">
                <Check className="size-4" /> Completed today
              </span>
            ) : (
              <span>3 questions · about 60 seconds</span>
            )}
          </div>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat label="Current streak" value={`${streak}`} />
        <Stat label="Best streak" value={`${best}`} />
        <Stat label="Quests live" value={`${quizzes.length}`} />
      </div>

      <section className="mt-10">
        <h2 className="text-lg font-bold">Past quests archive</h2>
        <ul className="mt-3 divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
          {archive.map((q) => (
            <li key={q.date} className="flex items-center gap-4 p-4">
              <span className="font-mono text-xs text-muted-foreground">
                {formatQuizDate(q.date)}
              </span>
              <span className="flex-1 text-sm font-medium">{q.title}</span>
              <button
                onClick={() => onReview(q)}
                className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold transition-colors hover:bg-secondary"
              >
                Review <ArrowRight className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      </section>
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
}: {
  question: (typeof quizzes)[number]["questions"][number];
  selected: number;
  isLast: boolean;
  index: number;
  total: number;
  score: number;
  onNext: () => void;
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

      <button
        onClick={onNext}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
      >
        {isLast ? "Complete today's quest" : `Next question (${index + 2} of ${total})`}
        <ArrowRight className="size-5" />
      </button>
    </section>
  );
}
