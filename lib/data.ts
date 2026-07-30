export type ProjectStatus = "idea" | "in_progress" | "recruiting" | "completed";
export type ProjectScale = "personal" | "industry_level";
export type AppStatus = "pending" | "accepted" | "rejected";

export interface Skill {
  id: string;
  label: string;
  proficiency?: "learning" | "comfortable" | "strong";
}

export interface TeamMember {
  userId: string;
  name: string;
  role: string;
  initials: string;
}

export interface SkillNeed {
  id: string;
  skill: string;
  roleTitle: string;
  spotsOpen: number;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  scale: ProjectScale;
  skills: string[];
  spotsOpen: number;
  owner: string;
  ownerName: string;
  university: string;
  team: TeamMember[];
  needs: SkillNeed[];
}

export interface UserLink {
  platform: string;
  url: string;
  icon: string;
}

export interface User {
  username: string;
  name: string;
  department: string;
  university: string;
  skills: Skill[];
  links: UserLink[];
  projectIds: string[];
}

export interface Application {
  id: string;
  projectId: string;
  projectTitle: string;
  roleTitle: string;
  skill: string;
  status: AppStatus;
  appliedAt: string;
  note: string;
  applicantName?: string;
  applicantUsername?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "campuslens",
    title: "CampusLens AR",
    description:
      "Augmented reality campus navigation that overlays live event info, office hours, and study-group meetups onto the physical environment. Built with ARKit on iOS and a lightweight cloud sync layer.",
    status: "recruiting",
    scale: "industry_level",
    skills: ["React Native", "ARKit", "Swift", "Firebase"],
    spotsOpen: 2,
    owner: "priya_v",
    ownerName: "Priya Venkat",
    university: "MIT",
    team: [
      { userId: "priya_v", name: "Priya Venkat", role: "Lead / iOS", initials: "PV" },
      { userId: "leo_m", name: "Leo Martinez", role: "Backend", initials: "LM" },
    ],
    needs: [
      { id: "n1", skill: "ARKit", roleTitle: "AR Engineer", spotsOpen: 1 },
      { id: "n2", skill: "UX Design", roleTitle: "Mobile Designer", spotsOpen: 1 },
    ],
  },
  {
    id: "opengrade",
    title: "OpenGrade",
    description:
      "Transparent, anonymous peer-grading platform for large lecture courses. Students submit rubric-based evaluations and see calibrated aggregate scores. Reduces TA grading load by ~60%.",
    status: "recruiting",
    scale: "industry_level",
    skills: ["Python", "FastAPI", "Postgres", "React"],
    spotsOpen: 3,
    owner: "marcus_w",
    ownerName: "Marcus Williams",
    university: "Stanford",
    team: [
      { userId: "marcus_w", name: "Marcus Williams", role: "Full-Stack Lead", initials: "MW" },
    ],
    needs: [
      { id: "n3", skill: "Python", roleTitle: "Backend Engineer", spotsOpen: 1 },
      { id: "n4", skill: "React", roleTitle: "Frontend Engineer", spotsOpen: 1 },
      { id: "n5", skill: "UX Design", roleTitle: "Product Designer", spotsOpen: 1 },
    ],
  },
  {
    id: "latticeos",
    title: "Lattice OS",
    description:
      "Research-grade microkernel written from scratch in Rust targeting RISC-V. Explores capability-based security and deterministic scheduling. Currently running on QEMU, targeting real hardware by summer.",
    status: "recruiting",
    scale: "personal",
    skills: ["Rust", "WASM", "Systems", "RISC-V"],
    spotsOpen: 1,
    owner: "asha_k",
    ownerName: "Asha Krishnan",
    university: "CMU",
    team: [
      { userId: "asha_k", name: "Asha Krishnan", role: "Systems Lead", initials: "AK" },
      { userId: "remi_d", name: "Remi Dubois", role: "Compiler", initials: "RD" },
    ],
    needs: [
      { id: "n6", skill: "Rust", roleTitle: "Systems Engineer", spotsOpen: 1 },
    ],
  },
  {
    id: "shelfshare",
    title: "ShelfShare",
    description:
      "P2P textbook lending app for university students. List a book, request a borrow, coordinate pickup — all within your campus network. Saves students an average of $400/semester.",
    status: "in_progress",
    scale: "personal",
    skills: ["Flutter", "Firebase", "UX", "Dart"],
    spotsOpen: 0,
    owner: "nat_b",
    ownerName: "Natalie Bouchard",
    university: "Berkeley",
    team: [
      { userId: "nat_b", name: "Natalie Bouchard", role: "Design + Mobile", initials: "NB" },
      { userId: "tom_c", name: "Tom Chen", role: "Backend", initials: "TC" },
      { userId: "sara_j", name: "Sara Jones", role: "iOS", initials: "SJ" },
    ],
    needs: [],
  },
  {
    id: "researchlink",
    title: "ResearchLink",
    description:
      "ML-powered matching between undergrads looking for research experience and faculty with open lab positions. Uses NLP to score skill overlap between student profiles and faculty papers.",
    status: "recruiting",
    scale: "industry_level",
    skills: ["Python", "NLP", "Postgres", "React"],
    spotsOpen: 2,
    owner: "chen_z",
    ownerName: "Chen Zhang",
    university: "MIT",
    team: [
      { userId: "chen_z", name: "Chen Zhang", role: "ML Lead", initials: "CZ" },
    ],
    needs: [
      { id: "n7", skill: "React", roleTitle: "Frontend Engineer", spotsOpen: 1 },
      { id: "n8", skill: "Postgres", roleTitle: "Data Engineer", spotsOpen: 1 },
    ],
  },
  {
    id: "gridironiq",
    title: "GridironIQ",
    description:
      "Sports analytics dashboard for campus athletic teams. Coaches upload game film and get automatic player tracking, heat maps, and formation analysis. Exploring a D3.js + WebGL render pipeline.",
    status: "idea",
    scale: "personal",
    skills: ["React", "D3.js", "Analytics", "Python"],
    spotsOpen: 3,
    owner: "dani_o",
    ownerName: "Dani Okafor",
    university: "Stanford",
    team: [
      { userId: "dani_o", name: "Dani Okafor", role: "Founder", initials: "DO" },
    ],
    needs: [
      { id: "n9", skill: "D3.js", roleTitle: "Data Viz Engineer", spotsOpen: 1 },
      { id: "n10", skill: "Python", roleTitle: "ML / CV Engineer", spotsOpen: 1 },
      { id: "n11", skill: "React", roleTitle: "Frontend Engineer", spotsOpen: 1 },
    ],
  },
  {
    id: "studymap",
    title: "StudyMap",
    description:
      "Real-time campus study-spot availability tracker. Sensors log occupancy, a mobile app surfaces open seats, and an ML model predicts crowding 30 minutes ahead.",
    status: "in_progress",
    scale: "industry_level",
    skills: ["IoT", "Python", "React Native", "ML/AI"],
    spotsOpen: 1,
    owner: "priya_v",
    ownerName: "Priya Venkat",
    university: "MIT",
    team: [
      { userId: "priya_v", name: "Priya Venkat", role: "PM + Mobile", initials: "PV" },
      { userId: "kai_l", name: "Kai Liu", role: "Hardware / IoT", initials: "KL" },
    ],
    needs: [
      { id: "n12", skill: "ML/AI", roleTitle: "ML Engineer", spotsOpen: 1 },
    ],
  },
  {
    id: "draftdesk",
    title: "DraftDesk",
    description:
      "Collaborative LaTeX editor with real-time multi-cursor, inline comment threads, and citation auto-complete via the Semantic Scholar API. Designed for academic co-authoring.",
    status: "completed",
    scale: "personal",
    skills: ["TypeScript", "WebSockets", "React", "Postgres"],
    spotsOpen: 0,
    owner: "marcus_w",
    ownerName: "Marcus Williams",
    university: "Stanford",
    team: [
      { userId: "marcus_w", name: "Marcus Williams", role: "Full-Stack", initials: "MW" },
      { userId: "yuki_s", name: "Yuki Sato", role: "Editor Engine", initials: "YS" },
    ],
    needs: [],
  },
];

export const CURRENT_USER: User = {
  username: "priya_v",
  name: "Priya Venkat",
  department: "Computer Science",
  university: "MIT",
  skills: [
    { id: "s1", label: "React Native", proficiency: "strong" },
    { id: "s2", label: "Swift", proficiency: "strong" },
    { id: "s3", label: "Python", proficiency: "comfortable" },
    { id: "s4", label: "ARKit", proficiency: "comfortable" },
    { id: "s5", label: "Firebase", proficiency: "comfortable" },
    { id: "s6", label: "Figma", proficiency: "learning" },
  ],
  links: [
    { platform: "GitHub", url: "https://github.com/priya_v", icon: "github" },
    { platform: "LinkedIn", url: "https://linkedin.com/in/priya_v", icon: "linkedin" },
    { platform: "Portfolio", url: "https://priyav.dev", icon: "globe" },
  ],
  projectIds: ["campuslens", "studymap"],
};

export const MOCK_APPLICATIONS: Application[] = [
  {
    id: "a1",
    projectId: "latticeos",
    projectTitle: "Lattice OS",
    roleTitle: "Systems Engineer",
    skill: "Rust",
    status: "pending",
    appliedAt: "2026-07-18",
    note: "I have 2 years of Rust experience and have contributed to the Tokio async runtime.",
  },
  {
    id: "a2",
    projectId: "researchlink",
    projectTitle: "ResearchLink",
    roleTitle: "Frontend Engineer",
    skill: "React",
    status: "accepted",
    appliedAt: "2026-07-10",
    note: "Built 3 production React apps, strong with TypeScript.",
  },
  {
    id: "a3",
    projectId: "gridironiq",
    projectTitle: "GridironIQ",
    roleTitle: "Frontend Engineer",
    skill: "React",
    status: "rejected",
    appliedAt: "2026-07-05",
    note: "",
  },
];

export const MOCK_RECEIVED: Application[] = [
  {
    id: "r1",
    projectId: "campuslens",
    projectTitle: "CampusLens AR",
    roleTitle: "AR Engineer",
    skill: "ARKit",
    status: "pending",
    appliedAt: "2026-07-20",
    note: "I shipped AR features in 2 App Store apps and know RealityKit well.",
    applicantName: "Jordan Wu",
    applicantUsername: "jordan_w",
  },
  {
    id: "r2",
    projectId: "campuslens",
    projectTitle: "CampusLens AR",
    roleTitle: "Mobile Designer",
    skill: "UX Design",
    status: "pending",
    appliedAt: "2026-07-19",
    note: "Figma + prototyping, 2 internships at consumer mobile companies.",
    applicantName: "Simone Park",
    applicantUsername: "simone_p",
  },
  {
    id: "r3",
    projectId: "studymap",
    projectTitle: "StudyMap",
    roleTitle: "ML Engineer",
    skill: "ML/AI",
    status: "accepted",
    appliedAt: "2026-07-12",
    note: "Published a time-series forecasting paper at NeurIPS workshop.",
    applicantName: "Arjun Mehta",
    applicantUsername: "arjun_m",
  },
];

export const SKILLS_LIST = [
  "React", "React Native", "TypeScript", "JavaScript", "Python", "Rust",
  "Go", "Swift", "Kotlin", "Flutter", "Dart", "Java", "C++", "C",
  "Node.js", "FastAPI", "Django", "PostgreSQL", "MongoDB", "Redis",
  "GraphQL", "REST", "WebSockets", "Docker", "Kubernetes", "AWS",
  "Firebase", "Supabase", "Three.js", "D3.js", "WASM", "ARKit",
  "ML/AI", "NLP", "Computer Vision", "PyTorch", "TensorFlow",
  "Figma", "UX Design", "Systems", "RISC-V", "IoT", "Hardware",
  "Solidity", "Analytics", "WebGL", "GSAP", "Tailwind CSS",
];

export const STATUS_META: Record<
  ProjectStatus,
  { label: string; bg: string; fg: string }
> = {
  idea:        { label: "IDEA",        bg: "var(--line)",   fg: "var(--ink)" },
  in_progress: { label: "IN PROGRESS", bg: "var(--growth)", fg: "var(--paper)" },
  recruiting:  { label: "RECRUITING",  bg: "var(--signal)", fg: "var(--ink)" },
  completed:   { label: "COMPLETED",   bg: "var(--ink)",    fg: "var(--paper)" },
};
