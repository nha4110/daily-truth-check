import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import type { GameMode } from "./gameModes";

export const XP_PER_CORRECT = 50;
export const XP_PER_LEVEL = 500;

export type Profile = {
  id: string;
  display_name: string;
  avatar_url: string | null;
  xp: number;
  current_streak: number;
  best_streak: number;
  last_completed_date: string | null;
  freezes: number;
  freeze_month: string;
};

export type Completion = { quest_date: string; mode: string; correct: number; total: number };

export function levelFromXp(xp: number) {
  return Math.floor(xp / XP_PER_LEVEL) + 1;
}
export function levelProgress(xp: number) {
  return (xp % XP_PER_LEVEL) / XP_PER_LEVEL;
}

function monthKey(d = new Date()) {
  return d.toISOString().slice(0, 7);
}
function dayKey(d = new Date()) {
  return d.toISOString().slice(0, 10);
}
function daysBetween(a: string, b: string) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

export function usePlayer() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async (userId: string) => {
    const [{ data: prof }, { data: comps }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("quest_completions").select("quest_date, mode, correct, total").eq("user_id", userId),
    ]);
    if (prof) setProfile(prof as Profile);
    setCompletions((comps ?? []) as Completion[]);
  }, []);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      if (s?.user) setTimeout(() => void load(s.user.id), 0);
      else {
        setProfile(null);
        setCompletions([]);
      }
    });
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session?.user) void load(data.session.user.id);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, [load]);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  /** Records a finished run, awards XP and rolls the streak (daily mode only). */
  const recordRun = useCallback(
    async (args: { questDate: string; mode: GameMode; correct: number; total: number }) => {
      if (!session?.user || !profile) return;
      const userId = session.user.id;
      const today = dayKey();

      await supabase.from("quest_completions").upsert(
        {
          user_id: userId,
          quest_date: args.questDate,
          mode: args.mode,
          correct: args.correct,
          total: args.total,
        },
        { onConflict: "user_id,quest_date,mode" },
      );

      const alreadyDone = completions.some(
        (c) => c.quest_date === args.questDate && c.mode === args.mode,
      );

      let freezes = profile.freeze_month === monthKey() ? profile.freezes : 1;
      let currentStreak = profile.current_streak;
      let last = profile.last_completed_date;

      if (args.questDate === today && last !== today) {
        const gap = last ? daysBetween(last, today) : Infinity;
        if (gap === 1) currentStreak += 1;
        else if (gap === 2 && freezes > 0) {
          currentStreak += 1;
          freezes -= 1;
        } else currentStreak = 1;
        last = today;
      }

      const xp = profile.xp + (alreadyDone ? 0 : args.correct * XP_PER_CORRECT);
      const next: Profile = {
        ...profile,
        xp,
        current_streak: currentStreak,
        best_streak: Math.max(currentStreak, profile.best_streak),
        last_completed_date: last,
        freezes,
        freeze_month: monthKey(),
      };
      setProfile(next);
      setCompletions((prev) => [
        ...prev.filter((c) => !(c.quest_date === args.questDate && c.mode === args.mode)),
        { quest_date: args.questDate, mode: args.mode, correct: args.correct, total: args.total },
      ]);

      await supabase
        .from("profiles")
        .update({
          xp: next.xp,
          current_streak: next.current_streak,
          best_streak: next.best_streak,
          last_completed_date: next.last_completed_date,
          freezes: next.freezes,
          freeze_month: next.freeze_month,
        })
        .eq("id", userId);
    },
    [session, profile, completions],
  );

  const displayStreak = (() => {
    const last = profile?.last_completed_date;
    if (!last || !profile) return 0;
    const gap = daysBetween(last, dayKey());
    if (gap <= 1) return profile.current_streak;
    if (gap === 2 && profile.freezes > 0) return profile.current_streak;
    return 0;
  })();

  const accuracy = (() => {
    const total = completions.reduce((s, c) => s + c.total, 0);
    if (!total) return 0;
    return Math.round((completions.reduce((s, c) => s + c.correct, 0) / total) * 100);
  })();

  return {
    session,
    profile,
    completions,
    loading,
    streak: displayStreak,
    accuracy,
    signOut,
    recordRun,
    todayKey: dayKey(),
  };
}