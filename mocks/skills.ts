import type { SkillOption } from "@/lib/models";

const CATEGORIES: [name: string, category: string][] = [
  ["ARKit", "Mobile"],
  ["Swift", "Mobile"],
  ["React Native", "Mobile"],
  ["React", "Frontend"],
  ["TypeScript", "Frontend"],
  ["D3.js", "Frontend"],
  ["UI/UX", "Design"],
  ["Figma", "Design"],
  ["Python", "Backend"],
  ["Node.js", "Backend"],
  ["Rust", "Backend"],
  ["C++", "Backend"],
  ["PostgreSQL", "Backend"],
  ["Machine Learning", "Data"],
];

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

export const mockSkillId = (name: string) => `mock-skill-${slug(name)}`;

export const MOCK_SKILLS: SkillOption[] = CATEGORIES.map(([name, category]) => ({
  id: mockSkillId(name),
  name,
  category,
}));
