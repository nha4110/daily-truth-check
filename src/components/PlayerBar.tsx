import { Snowflake, X } from "lucide-react";
import { levelFromXp, levelProgress, type Completion, type Profile } from "@/lib/player";

export function PlayerBar({
  profile,
  onOpenStats,
}: {
  profile: Profile;
  onOpenStats: () => void;
}) {
  const level = levelFromXp(profile.xp);
  const pct = Math.round(levelProgress(profile.xp) * 100);
  const initials = profile.display_name.slice(0, 2).toUpperCase();

  return (
    <button
      onClick={onOpenStats}
      className="flex min-w-0 shrink-0 items-center gap-2 rounded-full border border-border py-1 pl-1 pr-1 text-left transition-colors hover:bg-secondary sm:gap-3 sm:pr-3"
    >
      {profile.avatar_url ? (
        <img src={profile.avatar_url} alt="" className="size-8 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-ink font-mono text-xs text-ink-foreground">
          {initials}
        </span>
      )}
      <span className="hidden min-w-0 sm:block">
        <span className="block max-w-28 truncate text-xs font-semibold leading-tight">
          {profile.display_name}
        </span>
        <span className="mt-1 flex items-center gap-1.5">
          <span className="font-mono text-[0.6rem] text-muted-foreground">LV{level}</span>
          <span className="block h-1.5 w-16 overflow-hidden rounded-full bg-border">
            <span className="block h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </span>
        </span>
      </span>
    </button>
  );
}

export function FreezeBadge({ freezes }: { freezes: number }) {
  return (
    <span
      title={freezes > 0 ? "Streak freeze available this month" : "Freeze used this month"}
      className={
        "grid size-9 shrink-0 place-items-center rounded-full border border-border " +
        (freezes > 0 ? "text-accent-foreground bg-accent/50" : "text-muted-foreground opacity-50")
      }
    >
      <Snowflake className="size-4" />
    </span>
  );
}

export function StatsModal({
  profile,
  completions,
  streak,
  accuracy,
  onClose,
  onSignOut,
}: {
  profile: Profile;
  completions: Completion[];
  streak: number;
  accuracy: number;
  onClose: () => void;
  onSignOut: () => void;
}) {
  const level = levelFromXp(profile.xp);
  const pct = Math.round(levelProgress(profile.xp) * 100);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-ink/60 p-4 backdrop-blur-sm">
      <div className="animate-pop-in w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-xl">
        <div className="flex items-start justify-between">
          <div>
            <p className="eyebrow text-primary">Player stats</p>
            <h2 className="mt-2 text-xl font-bold">{profile.display_name}</h2>
          </div>
          <button onClick={onClose} aria-label="Close" className="text-muted-foreground hover:text-foreground">
            <X className="size-5" />
          </button>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between text-sm">
            <span className="font-semibold">Level {level}</span>
            <span className="font-mono text-xs text-muted-foreground">{profile.xp} XP</span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-border">
            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Cell label="Quests completed" value={`${completions.length}`} />
          <Cell label="Overall accuracy" value={`${accuracy}%`} />
          <Cell label="Current streak" value={`${streak}`} />
          <Cell label="Best streak" value={`${profile.best_streak}`} />
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Streak freezes left this month: <strong>{profile.freezes}</strong>
        </p>

        <button
          onClick={onSignOut}
          className="mt-5 w-full rounded-xl border border-border px-4 py-3 text-sm font-semibold transition-colors hover:bg-secondary"
        >
          Sign out
        </button>
      </div>
    </div>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-background px-4 py-3">
      <p className="font-display text-2xl font-extrabold">{value}</p>
      <p className="eyebrow mt-1 text-muted-foreground">{label}</p>
    </div>
  );
}