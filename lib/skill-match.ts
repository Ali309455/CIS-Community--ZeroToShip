import type { Project } from "@/lib/models";

export interface SkillMatch {
  project: Project;
  matchedSkills: string[];
}

export function matchProjectsBySkills(
  projects: Project[],
  skills: string[],
  excludeIds: Iterable<string> = [],
): SkillMatch[] {
  const wanted = new Set(skills.map((skill) => skill.trim().toLowerCase()).filter(Boolean));
  if (wanted.size === 0) return [];
  const excluded = new Set(excludeIds);

  return projects
    .filter((project) => project.status !== "completed" && !excluded.has(project.id))
    .map((project) => ({
      project,
      matchedSkills: project.skills.filter((skill) => wanted.has(skill.toLowerCase())),
    }))
    .filter((match) => match.matchedSkills.length > 0)
    .sort(
      (a, b) =>
        b.matchedSkills.length - a.matchedSkills.length ||
        a.project.title.localeCompare(b.project.title),
    );
}
