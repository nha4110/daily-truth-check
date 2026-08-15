import { useCallback, useEffect, useState } from "react";
import { MessageSquare, Send } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Row = {
  id: string;
  body: string;
  created_at: string;
  user_id: string;
  profiles: { display_name: string; avatar_url: string | null } | null;
};

export function Discussion({
  questDate,
  mode,
  canPost,
  onRequireAuth,
}: {
  questDate: string;
  mode: string;
  canPost: boolean;
  onRequireAuth: () => void;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("quest_comments")
      .select("id, body, created_at, user_id, profiles(display_name, avatar_url)")
      .eq("quest_date", questDate)
      .eq("mode", mode)
      .order("created_at", { ascending: false })
      .limit(50);
    setRows((data ?? []) as unknown as Row[]);
  }, [questDate, mode]);

  useEffect(() => {
    void load();
  }, [load]);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    if (!canPost) return onRequireAuth();
    const text = body.trim();
    if (!text) return;
    setBusy(true);
    const { data: auth } = await supabase.auth.getUser();
    if (auth.user) {
      await supabase.from("quest_comments").insert({
        user_id: auth.user.id,
        quest_date: questDate,
        mode,
        body: text,
      });
      setBody("");
      await load();
    }
    setBusy(false);
  }

  return (
    <section className="mt-4 rounded-xl border border-border bg-card p-5">
      <p className="eyebrow flex items-center gap-2 text-muted-foreground">
        <MessageSquare className="size-3.5" /> Discussion
      </p>

      <form onSubmit={post} className="mt-3 flex gap-2">
        <input
          value={body}
          onChange={(e) => setBody(e.target.value)}
          maxLength={500}
          placeholder={canPost ? "Share how you verified this…" : "Sign in to join the discussion"}
          className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm outline-none focus:border-primary"
        />
        <button
          type="submit"
          disabled={busy}
          aria-label="Post comment"
          className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-60"
        >
          <Send className="size-4" />
        </button>
      </form>

      <ul className="mt-4 space-y-3">
        {rows.length === 0 && (
          <li className="text-sm text-muted-foreground">No comments yet — start the thread.</li>
        )}
        {rows.map((r) => (
          <li key={r.id} className="flex gap-3">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-secondary font-mono text-[0.6rem] text-secondary-foreground">
              {(r.profiles?.display_name ?? "??").slice(0, 2).toUpperCase()}
            </span>
            <div>
              <p className="text-xs font-semibold">
                {r.profiles?.display_name ?? "Player"}{" "}
                <span className="font-normal text-muted-foreground">
                  {new Date(r.created_at).toLocaleDateString()}
                </span>
              </p>
              <p className="mt-0.5 text-sm leading-relaxed">{r.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}