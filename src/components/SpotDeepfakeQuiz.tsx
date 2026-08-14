import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Lightbulb, ScanFace, ShieldCheck, X } from "lucide-react";
import { deepfakeItems } from "@/lib/gameModes";
import { cn } from "@/lib/utils";

const SOURCES = [
  { label: "Reuters Fact Check", url: "https://www.reuters.com/fact-check/" },
  { label: "Bellingcat toolkit", url: "https://www.bellingcat.com/" },
];

export function SpotDeepfakeQuiz({
  onExit,
  onFinish,
  renderBelow,
}: {
  onExit: () => void;
  onFinish: (correct: number, total: number) => void;
  renderBelow?: React.ReactNode;
}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<boolean | null>(null);
  const [correct, setCorrect] = useState(0);
  const [hint, setHint] = useState(false);

  const item = deepfakeItems[i]!;
  const isLast = i === deepfakeItems.length - 1;
  const wasRight = picked !== null && picked === item.synthetic;

  function choose(synthetic: boolean) {
    setPicked(synthetic);
    if (synthetic === item.synthetic) setCorrect((c) => c + 1);
  }

  function next() {
    if (isLast) {
      onFinish(correct, deepfakeItems.length);
      return;
    }
    setI(i + 1);
    setPicked(null);
    setHint(false);
  }

  return (
    <section className="animate-pop-in">
      <div className="flex items-center justify-between gap-4">
        <button onClick={onExit} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="size-4" /> Exit
        </button>
        <p className="eyebrow text-muted-foreground">
          Artifact {i + 1} of {deepfakeItems.length}
        </p>
      </div>

      <article className="mt-5 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="flex items-center gap-2 bg-ink px-5 py-4 text-ink-foreground">
          <ScanFace className="size-4" />
          <p className="text-sm font-semibold">{item.caption}</p>
        </div>
        <p className="p-5 text-sm leading-relaxed text-card-foreground">{item.detail}</p>
      </article>

      {picked === null ? (
        <>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              onClick={() => choose(false)}
              className="rounded-xl border border-border bg-card p-5 text-left font-semibold transition-all hover:-translate-y-0.5 hover:border-success hover:shadow-md"
            >
              <ShieldCheck className="size-5 text-success" />
              <span className="mt-2 block">Genuine</span>
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Real capture of a real event
              </span>
            </button>
            <button
              onClick={() => choose(true)}
              className="rounded-xl border border-border bg-card p-5 text-left font-semibold transition-all hover:-translate-y-0.5 hover:border-destructive hover:shadow-md"
            >
              <ScanFace className="size-5 text-destructive" />
              <span className="mt-2 block">Deepfake / manipulated</span>
              <span className="mt-1 block text-xs font-normal text-muted-foreground">
                Synthetic or altered media
              </span>
            </button>
          </div>

          <button
            onClick={() => setHint(true)}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-medium text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <Lightbulb className="size-4" /> Coach hint
          </button>
          {hint && (
            <p className="mt-3 rounded-xl border border-dashed border-border bg-accent/40 p-4 text-sm leading-relaxed">
              Check whether the source is first-party and independently corroborated, then look for
              physics the model can&apos;t fake: cloth, shadows, teeth, text and room tone.
            </p>
          )}
        </>
      ) : (
        <div className="animate-pop-in">
          <span
            className={cn(
              "mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold",
              wasRight ? "bg-success text-success-foreground" : "bg-destructive text-destructive-foreground",
            )}
          >
            {wasRight ? <Check className="size-4" /> : <X className="size-4" />}
            {wasRight ? "Nailed it" : "Not quite"} — this was{" "}
            {item.synthetic ? "synthetic" : "genuine"}
          </span>

          <div className="mt-4 rounded-xl border border-border bg-accent/40 p-5">
            <p className="eyebrow text-accent-foreground">The tell</p>
            <p className="mt-2.5 text-sm leading-relaxed">{item.tell}</p>
          </div>

          <div className="mt-4 rounded-xl border border-dashed border-border bg-card p-5">
            <p className="eyebrow text-muted-foreground">Verify at the source</p>
            <ul className="mt-3 space-y-2">
              {SOURCES.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {renderBelow}

          <button
            onClick={next}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-base font-semibold text-primary-foreground transition-transform hover:-translate-y-0.5"
          >
            {isLast ? "Finish run" : "Next artifact"} <ArrowRight className="size-5" />
          </button>
        </div>
      )}
    </section>
  );
}
