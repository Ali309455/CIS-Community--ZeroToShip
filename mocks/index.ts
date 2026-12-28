// Demo data. Everything under mocks/ is fake and safe to delete.
// To remove it: delete this folder, then remove the mock imports/usages from:
//   - server/services/project.service.ts (getProjectById, listProjects)
//   - server/services/application.service.ts (applyToProject guard)
//   - app/api/skills/route.ts (merged skill list)
//   - app/projects/[projectId]/page.tsx (sample project notice)
//   - hooks/use-projects.ts, components/projects/sample-toggle.tsx, hooks/use-hide-samples.ts (hide button)
import type { Project } from "@/lib/models";
import { MOCK_PROJECTS } from "./projects";

export { MOCK_PROJECTS } from "./projects";
export { MOCK_SKILLS } from "./skills";
export { MOCK_PROJECT_PREFIX, isMockProjectId } from "./ids";

export function findMockProject(id: string): Project | undefined {
  return MOCK_PROJECTS.find((project) => project.id === id);
}
