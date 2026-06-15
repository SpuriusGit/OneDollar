// The three badges a payer can earn. Purely cosmetic — assigned at random the
// moment a payment succeeds. The whole point is delight, not balance.
export const ACHIEVEMENTS = [
  {
    id: "curious",
    label: "Curious",
    emoji: "🧐",
    description: "You wondered. You acted.",
  },
  {
    id: "very-curious",
    label: "Very Curious",
    emoji: "🔍",
    description: "Curiosity, but more so.",
  },
  {
    id: "extremely-curious",
    label: "Extremely Curious",
    emoji: "🚀",
    description: "Nothing could stop you.",
  },
] as const;

export type Achievement = (typeof ACHIEVEMENTS)[number];
export type AchievementId = Achievement["id"];

/** Pick one badge at random. */
export function randomAchievement(): Achievement {
  return ACHIEVEMENTS[Math.floor(Math.random() * ACHIEVEMENTS.length)];
}

/** Look up a badge by its id (e.g. when reading it back from the database). */
export function getAchievement(id: string | null | undefined): Achievement {
  return ACHIEVEMENTS.find((a) => a.id === id) ?? ACHIEVEMENTS[0];
}

/** Turn a country code into a friendly name, falling back to "Somewhere". */
export function countryName(code: string | null | undefined): string {
  if (!code) return "Somewhere";
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    return dn.of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

/** Turn an alpha-2 country code into its flag emoji (e.g. "DE" -> 🇩🇪). */
export function countryFlag(code: string | null | undefined): string {
  if (!code || code.length !== 2) return "🌍";
  const base = 0x1f1e6; // regional indicator "A"
  const chars = code
    .toUpperCase()
    .split("")
    .map((c) => base + (c.charCodeAt(0) - 65));
  return String.fromCodePoint(...chars);
}
