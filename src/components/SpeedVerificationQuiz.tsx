import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Timer, X } from "lucide-react";
import { speedItems } from "@/lib/gameModes";
import { cn } from "@/lib/utils";

const DURATION = 60;

export function SpeedVerificationQuiz({
  onExit,
  onFinish,
}: {
  onExit: () => void;
  onFinish: (correct: number, total: number) => void;
}) {
  const deck = useMemo(() => speedItems, []);
  const [i, setI] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [answered, setAnswered] = useState(0);
  const [left, setLeft] = useState(DURATION);
  const [flash, setFlash] = useState<"hit" | "miss" | null>(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (over) return;
    if (left <= 0) {
      setOver(true);
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left, over]);

  const item = deck[i];

  function answer(credible: boolean) {
    if (!item || over) return;
    const right = credible === item.credible;
    if (right) setCorrect((c) => c + 1);
    setAnswered((a) => a + 1);
    setFlash(right ? "hit" : "miss");
    setTimeout(() => setFlash(null), 220);
    if (i + 1 >= deck.length) setOver(true);
    else setI(i + 1);
  }

  if (over) {
    return (
      <section className="animate-pop-in text-center">
        <p className="eyebrow text-primary">Time&apos;s up</p>
        <p className="mt-3 font-display text-6xl font-extrabold">
          {correct}
          <span className="text-2xl text-muted-foreground">/{answered || 1}</span>
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          {answered} headline{answered === 1 ? "" : "s"} judged in {DURATION} seconds.
        </p>
        <button
          onClick={() => onFinish(correct, Math.max(answered, 1))}
          className="mt-6 w-full rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
        >
          Bank my XP
        </button>
        <button onClick={onExit} className="mt-3 w-full text-sm text-muted-foreground hover:text-foreground">
          Back to home
        </button>
      </section>
    );
  }

  return (
    <section className="animate-pop-in">
      <div className="flex items-center justify-between gap-4">
        <button onClick={onExit} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Exit
        </button>
        <span className="flex items-center gap-2 font-mono text-sm font-semibold">
          <Timer className={cn("size-4", left <= 10 && "text-destructive")} />
          {String(left).padStart(2, "0")}s
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-border">
        <div
          className="h-full rounded-full bg-primary transition-all duration-1000 ease-linear"
          style={{ width: `${(left / DURATION) * 100}%` }}
        />
      </div>

      <article
        className={cn(
          "mt-6 grid min-h-44 place-items-center rounded-2xl border-2 border-border bg-card p-8 text-center transition-colors",
          flash === "hit" && "border-success bg-success/10",
          flash === "miss" && "border-destructive bg-destructive/10",
        )}
      >
        <h2 className="text-xl font-bold leading-snug sm:text-2xl">{item?.headline}</h2>
      </article>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          onClick={() => answer(false)}
          className="flex items-center justify-center gap-2 rounded-xl bg-destructive px-4 py-5 font-semibold text-destructive-foreground transition-transform hover:-translate-y-0.5"
        >
          <X className="size-5" /> Clickbait
        </button>
        <button
          onClick={() => answer(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-success px-4 py-5 font-semibold text-success-foreground transition-transform hover:-translate-y-0.5"
        >
          <Check className="size-5" /> Credible
        </button>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">
        {correct} correct · {answered} judged
      </p>
    </section>
  );
}
