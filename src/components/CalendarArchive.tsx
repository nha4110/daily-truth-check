import { useState } from "react";
import { ChevronLeft, ChevronRight, Check, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

function key(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

export function CalendarArchive({
  completedDates,
  availableDates,
  today,
  onPick,
}: {
  completedDates: string[];
  availableDates: string[];
  today: string;
  onPick: (date: string) => void;
}) {
  const now = new Date(today);
  const [cursor, setCursor] = useState({ y: now.getUTCFullYear(), m: now.getUTCMonth() });

  const first = new Date(Date.UTC(cursor.y, cursor.m, 1));
  const startPad = (first.getUTCDay() + 6) % 7; // Monday-first
  const days = new Date(Date.UTC(cursor.y, cursor.m + 1, 0)).getUTCDate();
  const label = first.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const done = new Set(completedDates);
  const available = new Set(availableDates);

  function shift(delta: number) {
    const d = new Date(Date.UTC(cursor.y, cursor.m + delta, 1));
    setCursor({ y: d.getUTCFullYear(), m: d.getUTCMonth() });
  }

  return (
    <section className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Quest calendar</h2>
        <div className="flex items-center gap-1">
          <button onClick={() => shift(-1)} aria-label="Previous month" className="grid size-8 place-items-center rounded-lg border border-border hover:bg-secondary">
            <ChevronLeft className="size-4" />
          </button>
          <span className="min-w-36 text-center text-sm font-medium">{label}</span>
          <button onClick={() => shift(1)} aria-label="Next month" className="grid size-8 place-items-center rounded-lg border border-border hover:bg-secondary">
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-7 gap-1.5 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="eyebrow text-muted-foreground">
            {d}
          </span>
        ))}
        {Array.from({ length: startPad }).map((_, i) => (
          <span key={`pad-${i}`} />
        ))}
        {Array.from({ length: days }).map((_, i) => {
          const date = key(cursor.y, cursor.m, i + 1);
          const isDone = done.has(date);
          const isToday = date === today;
          const playable = available.has(date);
          const missed = !isDone && playable && date < today;
          return (
            <button
              key={date}
              disabled={!playable || date > today}
              onClick={() => onPick(date)}
              className={cn(
                "relative grid aspect-square place-items-center rounded-lg border text-sm transition-colors",
                isDone && "border-success bg-success/15 text-success",
                missed && "border-destructive/50 bg-destructive/10 text-destructive",
                !isDone && !missed && "border-border text-muted-foreground",
                isToday && "ring-2 ring-primary",
                playable && date <= today ? "hover:bg-secondary" : "opacity-45",
              )}
            >
              {isDone ? <Check className="size-4" /> : i + 1}
              {isDone && isToday && (
                <Flame className="absolute -right-0.5 -top-1 size-3.5 text-primary" />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded border border-success bg-success/20" /> Completed</span>
        <span className="flex items-center gap-1.5"><span className="size-3 rounded border border-destructive/50 bg-destructive/10" /> Missed — replay it</span>
        <span className="flex items-center gap-1.5"><Flame className="size-3.5 text-primary" /> Streak day</span>
      </div>
    </section>
  );
}