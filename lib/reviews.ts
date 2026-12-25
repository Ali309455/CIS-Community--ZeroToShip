export const REVIEW_MAX_LENGTH = 500;
export const MAX_REVIEW_SKILLS = 5;

export function parseReviewSkills(value: string | null | undefined): string[] {
  if (!value) return [];
  try {
    const parsed: unknown = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

export function normalizeReviewSkills(
  input: unknown,
  allowed: string[],
  existing: string[] = [],
): { skills: string[]; invalid: string | null } {
  if (input === undefined || input === null) return { skills: [], invalid: null };
  if (!Array.isArray(input)) return { skills: [], invalid: "Skill tags must be a list" };

  const byName = new Map<string, string>();
  for (const name of [...existing, ...allowed]) {
    if (name) byName.set(name.toLowerCase(), name);
  }

  const seen = new Set<string>();
  const skills: string[] = [];
  for (const raw of input) {
    if (typeof raw !== "string") return { skills: [], invalid: "Skill tags must be text" };
    const name = raw.trim();
    if (!name) continue;
    if (name.length > 64) return { skills: [], invalid: "A skill tag is too long" };

    const key = name.toLowerCase();
    if (seen.has(key)) continue;
    const canonical = byName.get(key);
    if (!canonical) return { skills: [], invalid: "Choose skills from their profile" };
    if (skills.length >= MAX_REVIEW_SKILLS) {
      return { skills: [], invalid: `Choose up to ${MAX_REVIEW_SKILLS} skills` };
    }
    seen.add(key);
    skills.push(canonical);
  }

  return { skills, invalid: null };
}
