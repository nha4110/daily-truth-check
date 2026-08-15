import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Lightbulb, Newspaper, X } from "lucide-react";
import { fixerRounds } from "@/lib/gameModes";
import { cn } from "@/lib/utils";

export function HeadlineFixerQuiz({
  onExit,
  onFinish,
  renderBelow,
}: {
  onExit: () => void;
  onFinish: (correct: number, total: number) => void;
  renderBelow?: React.ReactNode;
}) {
  const [r, setR] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(() =>
    fixerRounds[0]!.slots.map(() => null),
  );
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [hint, setHint] = useState(false);

  const round = fixerRounds[r]!;
  const isLast = r === fixerRounds.length - 1;
  const complete =
    picks.length === round.slots.length && picks.every((p) => p !== null);
  const allRight = round.slots.every((s, i) => picks[i] === s.correct);

  function pick(slot: number, option: number) {
    if (submitted) return;
    setPicks((prev) => prev.map((p, i) => (i === slot ? option : p)));
  }

  function submit() {
    setSubmitted(true);
    if (round.slots.every((s, i) => picks[i] === s.correct)) setCorrect((c) => c + 1);
  }

  function next() {
    const reset = (nextIndex: number) => {
      setPicks(fixerRounds[nextIndex]!.slots.map(() => null));
      setSubmitted(false);
      setHint(false);
    };
    if (isLast) {
      // Clear the board before handing off so a replay starts from scratch.
      setR(0);
      reset(0);
      setCorrect(0);
      onFinish(correct, fixerRounds.length);
      return;
    }
    setR(r + 1);
    reset(r + 1);
  }

  return (
    <section className="animate-pop-in">
      <div className="flex items-center justify-between gap-4">
        <button onClick={onExit} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Exit
        </button>
        <p className="eyebrow text-muted-foreground">
          Headline {r + 1} of {fixerRounds.length}
        </p>
      </div>

      <article className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-2 bg-ink px-5 py-3 text-ink-foreground">
          <Newspaper className="size-4" />
          <p className="eyebrow">As published</p>
        </div>
        <p className="px-5 py-4 text-lg font-bold leading-snug">{round.clickbait}</p>
        <p className="border-t border-border bg-secondary/50 px-5 py-3 text-sm text-muted-foreground">
          What the article actually reports: {round.facts}
        </p>
      </article>

      <div className="mt-6 grid gap-4">
        {round.slots.map((slot, si) => (
          <div key={slot.label}>
            <p className="eyebrow text-muted-foreground">{slot.label}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {slot.options.map((opt, oi) => {
                const chosen = picks[si] === oi;
                const isRight = oi === slot.correct;
                return (
                  <button
                    key={opt}
                    onClick={() => pick(si, oi)}
                    className={cn(
                      "rounded-full border px-4 py-2 text-sm transition-colors",
                      !submitted && chosen && "border-primary bg-primary/12 font-semibold text-primary",
                      !submitted && !chosen && "border-border bg-card hover:bg-secondary",
                      submitted && isRight && "border-success bg-success/15 font-semibold text-success",
                      submitted && !isRight && chosen && "border-destructive bg-destructive/10 text-destructive",
                      submitted && !isRight && !chosen && "border-border opacity-50",
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {!submitted ? (
        <>
          <button
            onClick={submit}
            disabled={!complete}
            className="mt-6 w-full rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            Publish my rewrite
          </button>
          <button
            onClick={() => setHint(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Lightbulb className="size-4" /> Coach hint
          </button>
          {hint && (
            <p className="mt-3 rounded-xl border border-dashed border-border bg-accent/40 p-4 text-sm leading-relaxed">
              A fair headline carries the size and certainty of the evidence: name who said it, keep
              the verb hedged, and match the scope to what was actually studied.
            </p>
          )}
        </>
      ) : (
        <div className="animate-pop-in">
          <span
            className={cn(
              "mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold",
              allRight ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground",
            )}
          >
            {allRight ? <Check className="size-4" /> : <X className="size-4" />}
            {allRight ? "Clean rewrite" : "Still carrying hype"}
          </span>

          <div className="mt-4 rounded-xl border border-success/50 bg-success/10 p-5">
            <p className="eyebrow text-success">Neutral formulation</p>
            <p className="mt-2 text-base font-semibold leading-snug">{round.neutral}</p>
          </div>

          <div className="mt-4 rounded-xl border border-border bg-accent/40 p-5">
            <p className="eyebrow text-accent-foreground">Why this matters</p>
            <p className="mt-2.5 text-sm leading-relaxed">
              Sensational headlines import certainty the reporting never claimed. Attribution, a
              hedged verb and an honest effect size keep the headline inside the evidence.
            </p>
          </div>

          {renderBelow}

          <button
            onClick={next}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            {isLast ? "Finish run" : "Next headline"} <ArrowRight className="size-5" />
          </button>
        </div>
      )}
    </section>
  );
}
