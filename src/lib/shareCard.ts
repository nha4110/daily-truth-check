export function buildShareCard(args: {
  questNumber: number;
  correct: number;
  total: number;
  streak: number;
  modeLabel: string;
}) {
  const squares =
    "🟩".repeat(args.correct) + "⬜".repeat(Math.max(0, args.total - args.correct));
  return [
    `🧠 MIL Quest #${args.questNumber} — ${args.modeLabel}`,
    `${squares} ${args.correct}/${args.total} Correct`,
    `🔥 ${args.streak} Day Streak`,
    "",
    "Verify primary sources at: milquest.app",
  ].join("\n");
}

export async function copyShareCard(text: string) {
  try {
    if (navigator.share) {
      await navigator.share({ title: "MIL Quest", text });
      return true;
    }
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}