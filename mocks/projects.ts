import type { Project, SkillNeed, TeamMember } from "@/lib/models";
import { initials } from "@/lib/format";
import { mockSkillId } from "./skills";

const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

const user = (name: string) => `mock-user-${slug(name)}`;

const member = (name: string, role: string): TeamMember => ({
  userId: user(name),
  name,
  role,
  initials: initials(name),
});

const need = (projectId: string, skill: string, roleTitle: string, spotsOpen = 1): SkillNeed => ({
  id: `mock-need-${slug(projectId)}-${slug(skill)}`,
  skillId: mockSkillId(skill),
  skill,
  roleTitle,
  spotsOpen,
});

function mockProject(input: Omit<Project, "skills" | "spotsOpen">): Project {
  return {
    ...input,
    skills: [...new Set(input.needs.map((n) => n.skill))],
    spotsOpen: input.needs.reduce((sum, n) => sum + n.spotsOpen, 0),
  };
}

const PRIYA = "Priya Venkat";
const MARCUS = "Marcus Williams";

export const MOCK_PROJECTS: Project[] = [
  mockProject({
    id: "mock-campuslens",
    title: "CampusLens AR",
    description:
      "Augmented reality campus navigation that overlays live event info, office hours, and study-group meetups onto the physical environment. Built with ARKit on iOS and a lightweight cloud sync layer.",
    status: "recruiting",
    scale: "industry_level",
    owner: user(PRIYA),
    ownerName: PRIYA,
    university: "MIT",
    team: [member(PRIYA, "Owner"), member("Leo Martinez", "Backend")],
    needs: [
      need("campuslens", "ARKit", "AR Engineer"),
      need("campuslens", "Swift", "iOS Engineer"),
      need("campuslens", "UI/UX", "Mobile Designer"),
    ],
  }),
  mockProject({
    id: "mock-opengrade",
    title: "OpenGrade",
    description:
      "Transparent, anonymous peer-grading platform for large lecture courses. Students submit rubric-based evaluations and see calibrated aggregate scores. Reduces TA grading load by about 60%.",
    status: "recruiting",
    scale: "industry_level",
    owner: user(MARCUS),
    ownerName: MARCUS,
    university: "Stanford",
    team: [member(MARCUS, "Owner")],
    needs: [
      need("opengrade", "Python", "Backend Engineer"),
      need("opengrade", "React", "Frontend Engineer"),
      need("opengrade", "TypeScript", "Full-Stack Engineer"),
    ],
  }),
  mockProject({
    id: "mock-latticeos",
    title: "Lattice OS",
    description:
      "Research-grade microkernel written from scratch in Rust targeting RISC-V. Explores capability-based security and deterministic scheduling. Currently running on QEMU, targeting real hardware by summer.",
    status: "recruiting",
    scale: "personal",
    owner: user("Asha Krishnan"),
    ownerName: "Asha Krishnan",
    university: "CMU",
    team: [member("Asha Krishnan", "Owner"), member("Remi Dubois", "Compiler")],
    needs: [
      need("latticeos", "Rust", "Systems Engineer"),
      need("latticeos", "C++", "Compiler Engineer"),
    ],
  }),
  mockProject({
    id: "mock-shelfshare",
    title: "ShelfShare",
    description:
      "P2P textbook lending app for university students. List a book, request a borrow, coordinate pickup — all within your campus network. Saves students an average of $400 per semester.",
    status: "in_progress",
    scale: "personal",
    owner: user("Natalie Bouchard"),
    ownerName: "Natalie Bouchard",
    university: "Berkeley",
    team: [
      member("Natalie Bouchard", "Owner"),
      member("Tom Chen", "Backend"),
      member("Sara Jones", "iOS"),
    ],
    needs: [],
  }),
  mockProject({
    id: "mock-researchlink",
    title: "ResearchLink",
    description:
      "ML-powered matching between undergrads looking for research experience and faculty with open lab positions. Uses NLP to score skill overlap between student profiles and faculty papers.",
    status: "recruiting",
    scale: "industry_level",
    owner: user("Chen Zhang"),
    ownerName: "Chen Zhang",
    university: "MIT",
    team: [member("Chen Zhang", "Owner")],
    needs: [
      need("researchlink", "React", "Frontend Engineer"),
      need("researchlink", "Node.js", "Backend Engineer"),
      need("researchlink", "PostgreSQL", "Data Engineer"),
      need("researchlink", "Machine Learning", "ML Engineer"),
    ],
  }),
  mockProject({
    id: "mock-gridironiq",
    title: "GridironIQ",
    description:
      "Sports analytics dashboard for campus athletic teams. Coaches upload game film and get automatic player tracking, heat maps, and formation analysis. Exploring a D3.js and WebGL render pipeline.",
    status: "idea",
    scale: "personal",
    owner: user("Dani Okafor"),
    ownerName: "Dani Okafor",
    university: "Stanford",
    team: [member("Dani Okafor", "Owner")],
    needs: [
      need("gridironiq", "React", "Frontend Engineer"),
      need("gridironiq", "Python", "ML / CV Engineer"),
      need("gridironiq", "D3.js", "Data Viz Engineer"),
      need("gridironiq", "Figma", "Product Designer"),
    ],
  }),
  mockProject({
    id: "mock-studymap",
    title: "StudyMap",
    description:
      "Real-time campus study-spot availability tracker. Sensors log occupancy, a mobile app surfaces open seats, and an ML model predicts crowding 30 minutes ahead.",
    status: "in_progress",
    scale: "industry_level",
    owner: user(PRIYA),
    ownerName: PRIYA,
    university: "MIT",
    team: [member(PRIYA, "Owner"), member("Kai Liu", "Hardware / IoT")],
    needs: [
      need("studymap", "Machine Learning", "ML Engineer"),
      need("studymap", "React Native", "Mobile Engineer"),
    ],
  }),
  mockProject({
    id: "mock-draftdesk",
    title: "DraftDesk",
    description:
      "Collaborative LaTeX editor with real-time multi-cursor, inline comment threads, and citation auto-complete via the Semantic Scholar API. Designed for academic co-authoring.",
    status: "completed",
    scale: "personal",
    owner: user(MARCUS),
    ownerName: MARCUS,
    university: "Stanford",
    team: [member(MARCUS, "Owner"), member("Yuki Sato", "Editor Engine")],
    needs: [],
  }),
];
