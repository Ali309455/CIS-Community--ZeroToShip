export const MOCK_PROJECT_PREFIX = "mock-";

export function isMockProjectId(id: string): boolean {
  return id.startsWith(MOCK_PROJECT_PREFIX);
}
