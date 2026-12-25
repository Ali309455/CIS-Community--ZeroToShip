export interface UniversityOption {
  name: string;
  aliases: string[];
}

export const OTHER_UNIVERSITY = "Other (not listed)";

/**
 * HEC-recognised universities and degree-awarding institutions with a main
 * campus in Karachi, plus HEC-recognised Karachi campuses of universities
 * based elsewhere. Checked against the HEC "Recognised Universities" and
 * "HEC recognized Campuses" lists.
 */
const KARACHI_UNIVERSITY_SOURCE: UniversityOption[] = [
  {
    name: "Adam Institute of Social & Management Science",
    aliases: ["AISMS", "Adam Institute", "Adam Institute Karachi"],
  },
  {
    name: "Aga Khan University",
    aliases: ["AKU", "Aga Khan University Hospital", "AKU Karachi"],
  },
  {
    name: "Air University",
    aliases: ["AU", "Air University Karachi", "Air University Karachi Campus"],
  },
  {
    name: "Al-Ghazali University",
    aliases: ["Al Ghazali University", "Al-Ghazali University Karachi"],
  },
  {
    name: "Al-Kawthar University",
    aliases: ["Al Kawthar University", "Al-Kawthar University Karachi"],
  },
  {
    name: "Bahria University",
    aliases: ["Bahria", "Bahria University Karachi", "Bahria University Karachi Campus", "BUKC"],
  },
  {
    name: "Baqai Medical University",
    aliases: ["BMU", "Baqai", "Baqai Medical University Karachi"],
  },
  {
    name: "Benazir Bhutto Shaheed University Lyari",
    aliases: ["BBSUL", "Benazir Bhutto Shaheed University", "BBSU Lyari"],
  },
  {
    name: "Commecs Institute of Business & Emerging Sciences",
    aliases: ["Commecs", "CIBES", "Commecs Karachi"],
  },
  {
    name: "Dadabhoy Institute of Higher Education",
    aliases: ["DIHE", "Dadabhoy", "Dadabhoy Institute"],
  },
  {
    name: "Dawood University of Engineering & Technology",
    aliases: ["DUET", "Dawood University", "Dawood UET", "Dawood University Karachi"],
  },
  {
    name: "Denning Institute of Technology and Entrepreneurship",
    aliases: ["Denning", "Denning Institute", "DITE"],
  },
  {
    name: "DHA Suffa University",
    aliases: ["DSU", "DHA Suffa", "DHA Suffa University Karachi"],
  },
  {
    name: "Dow University of Health Sciences",
    aliases: ["DUHS", "Dow University", "DOW", "Dow University Karachi"],
  },
  {
    name: "Emaan Institute of Management & Sciences",
    aliases: ["Emaan Institute", "Eman Institute of Management & Sciences", "EIMS"],
  },
  {
    name: "Federal Urdu University of Arts, Sciences & Technology",
    aliases: ["FUUAST", "Federal Urdu University", "Federal Urdu University Karachi"],
  },
  {
    name: "Greenwich University",
    aliases: ["Greenwich", "Greenwich University Karachi"],
  },
  {
    name: "Habib University",
    aliases: ["Habib", "Habib University Karachi"],
  },
  {
    name: "Hamdard University",
    aliases: ["Hamdard", "Hamdard University Karachi"],
  },
  {
    name: "Hands Institute of Development Studies",
    aliases: ["Hands-Institute of Development Studies", "Hands Institute", "HIDS"],
  },
  {
    name: "ILMA University",
    aliases: ["ILMA", "Ilma University Karachi"],
  },
  {
    name: "Indus University",
    aliases: ["Indus", "Indus University Karachi"],
  },
  {
    name: "Indus Valley School of Art & Architecture",
    aliases: ["IVS", "IVSAA", "Indus Valley School"],
  },
  {
    name: "Institute of Business Administration",
    aliases: ["IBA", "IBA Karachi", "Institute of Business Administration Karachi"],
  },
  {
    name: "Institute of Business Management",
    aliases: ["IoBM", "IOBM", "Institute of Business Management Karachi"],
  },
  {
    name: "Institute of Space Technology",
    aliases: ["IST", "IST Karachi", "KICSIT", "Institute of Space Technology Karachi"],
  },
  {
    name: "Iqra University",
    aliases: ["Iqra", "Iqra University Karachi"],
  },
  {
    name: "Isra University",
    aliases: ["Isra", "Isra University Karachi", "Isra University Karachi Campus"],
  },
  {
    name: "Jinnah Sindh Medical University",
    aliases: ["JSMU", "Jinnah Sindh Medical University Karachi"],
  },
  {
    name: "Jinnah University for Women",
    aliases: ["JUW", "Jinnah University for Women Karachi"],
  },
  {
    name: "Karachi Institute of Economics & Technology",
    aliases: ["KIET", "PAF-KIET", "PAF KIET", "PAF Karachi Institute of Economics & Technology", "KIET Karachi"],
  },
  {
    name: "Karachi Institute of Technology and Entrepreneurship",
    aliases: ["KITE", "KITE Karachi"],
  },
  {
    name: "Karachi Metropolitan University",
    aliases: ["KMU Karachi", "Karachi Metropolitan", "Karachi Metropolitan University Karachi"],
  },
  {
    name: "Karachi School of Business and Leadership",
    aliases: ["KSBL", "Karachi School of Business & Leadership", "KSBL Karachi"],
  },
  {
    name: "KASB Institute of Technology",
    aliases: ["KASBIT", "KASB", "KASB Institute", "KASB Institute of Technology Karachi"],
  },
  {
    name: "Malir University of Science & Technology",
    aliases: ["Malir University", "MUST Karachi", "Malir University Karachi"],
  },
  {
    name: "Metropolitan University Karachi",
    aliases: ["Metropolitan University", "Metro University Karachi"],
  },
  {
    name: "Millennium Institute of Technology and Entrepreneurship",
    aliases: ["MiTE", "MITE", "Millennium Institute", "MiTE Karachi"],
  },
  {
    name: "Muhammad Ali Jinnah University",
    aliases: ["MAJU", "Mohammad Ali Jinnah University", "Muhammad Ali Jinnah University Karachi"],
  },
  {
    name: "National Textile University",
    aliases: ["NTU", "NTU Karachi", "National Textile University Karachi", "National Textile University Karachi Campus"],
  },
  {
    name: "National University of Computer & Emerging Sciences",
    aliases: ["FAST", "FAST-NUCES", "FAST University", "NUCES", "FAST Karachi", "FAST-NUCES Karachi"],
  },
  {
    name: "National University of Modern Languages",
    aliases: ["NUML", "NUML Karachi", "NUML Karachi Campus"],
  },
  {
    name: "National University of Sciences & Technology",
    aliases: ["NUST", "PNEC", "NUST Karachi", "PNEC NUST", "Pakistan Navy Engineering College"],
  },
  {
    name: "NED University of Engineering & Technology",
    aliases: ["NED", "NED University", "NED UET", "NEDUET", "NED University Karachi"],
  },
  {
    name: "Newport Institute of Communications & Economics",
    aliases: ["Newport", "Newports Institute", "Newport Institute", "Newport Institute Karachi"],
  },
  {
    name: "PAF Air War College Institute",
    aliases: ["PAF Air War College", "Air War College Institute", "AWCI", "AWC Karachi"],
  },
  {
    name: "Pakistan Naval Academy",
    aliases: ["PNA", "Pakistan Navy Academy", "Pakistan Naval Academy Karachi"],
  },
  {
    name: "Preston Institute of Management, Science & Technology",
    aliases: ["PIMSAT", "Preston Institute", "Preston Institute Karachi"],
  },
  {
    name: "Preston University",
    aliases: ["Preston", "Preston University Karachi"],
  },
  {
    name: "Saifee Burhani University",
    aliases: ["SBU", "Saifee Burhani", "Saifee Burhani University Karachi"],
  },
  {
    name: "Salim Habib University",
    aliases: ["SHU", "Salim Habib", "Barrett Hodgson University", "Barret Hodgson University", "BHU Karachi"],
  },
  {
    name: "Shaheed Benazir Bhutto City University",
    aliases: ["SBBCU", "SBB City University", "Benazir Bhutto City University"],
  },
  {
    name: "Shaheed Benazir Bhutto Dewan University",
    aliases: ["SBBDU", "SBB Dewan University", "Dewan University", "Shaheed Benazir Bhutto Dewan University Karachi"],
  },
  {
    name: "Shaheed Zulfikar Ali Bhutto Institute of Science & Technology",
    aliases: [
      "SZABIST",
      "Shaheed Zulfiqar Ali Bhutto Institute of Science & Technology",
      "Shaheed Zulfiqar Ali Bhutto Institute of Science and Technology",
      "SZABIST Karachi",
    ],
  },
  {
    name: "Shaheed Zulfiqar Ali Bhutto University of Law",
    aliases: ["SZABUL", "SZABUL Karachi", "Bhutto University of Law"],
  },
  {
    name: "Sindh Institute of Management & Technology",
    aliases: ["SIMT", "Sindh Institute of Management and Technology", "SIMT Karachi"],
  },
  {
    name: "Sindh Institute of Medical Sciences",
    aliases: ["SIMS", "Sindh Institute of Medical Sciences Karachi"],
  },
  {
    name: "Sindh Madressatul Islam University",
    aliases: ["SMIU", "Sindh Madresatul Islam University", "SMI University"],
  },
  {
    name: "Sir Syed University of Engineering & Technology",
    aliases: ["SSUET", "Sir Syed University", "Sir Syed UET", "Sir Syed University of Engineering and Technology"],
  },
  {
    name: "Sohail University",
    aliases: ["Sohail", "Sohail University Karachi"],
  },
  {
    name: "Textile Institute of Pakistan",
    aliases: ["TIP", "Textile Institute", "Textile Institute of Pakistan Karachi"],
  },
  {
    name: "The Nazeer Hussain University",
    aliases: ["NHU", "Nazeer Hussain University", "Nazir Hussain University"],
  },
  {
    name: "The Sindh Institute of Physical Medicine and Rehabilitation",
    aliases: ["SIPMR", "Sindh Institute of Physical Medicine & Rehabilitation", "SIPM&R"],
  },
  {
    name: "UIT University",
    aliases: ["UIT", "UIT Karachi"],
  },
  {
    name: "University of Karachi",
    aliases: ["KU", "Karachi University", "UoK"],
  },
  {
    name: "Ziauddin University",
    aliases: ["ZU", "Zia ud Din University", "Zia-ud-Din University", "Zia Uddin University", "Ziauddin"],
  },
];

export const KARACHI_UNIVERSITIES: UniversityOption[] = [...KARACHI_UNIVERSITY_SOURCE].sort((a, b) =>
  a.name.localeCompare(b.name),
);

export const UNIVERSITY_NAMES: string[] = KARACHI_UNIVERSITIES.map((university) => university.name);

export function normalizeUniversityText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['\u2019`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

const OTHER_ALIASES = new Set(
  ["other", "other university", "other not listed", "not listed", "other institution", "other karachi university"].map(
    normalizeUniversityText,
  ),
);

const UNIVERSITY_LOOKUP = new Map<string, string>();
for (const university of KARACHI_UNIVERSITIES) {
  for (const label of [university.name, ...university.aliases]) {
    const normalized = normalizeUniversityText(label);
    if (!UNIVERSITY_LOOKUP.has(normalized)) UNIVERSITY_LOOKUP.set(normalized, university.name);
  }
}

/** Maps known variants ("ned", "NED University", "ned University") to the canonical name. */
export function canonicalizeUniversity(value: string): string | null {
  const normalized = normalizeUniversityText(value);
  if (!normalized) return null;
  if (OTHER_ALIASES.has(normalized)) return OTHER_UNIVERSITY;

  const direct = UNIVERSITY_LOOKUP.get(normalized);
  if (direct) return direct;

  const tokens = normalized.split(" ");
  if (!tokens.some((token) => token.length >= 3)) return null;

  const matches = new Set<string>();
  for (const university of KARACHI_UNIVERSITIES) {
    const words = normalizeUniversityText(university.name).split(" ");
    if (tokens.every((token) => words.some((word) => word.startsWith(token)))) {
      matches.add(university.name);
    }
  }
  return matches.size === 1 ? [...matches][0] : null;
}

/** True when both values refer to the same canonical university. Unknown legacy values compare case-insensitively. */
export function sameUniversity(a: string | null | undefined, b: string | null | undefined): boolean {
  const left = a ? canonicalizeUniversity(a) ?? normalizeUniversityText(a) : "";
  const right = b ? canonicalizeUniversity(b) ?? normalizeUniversityText(b) : "";
  return left !== "" && left === right;
}

/** Search by canonical name and aliases. An empty query returns every known Karachi university. */
export function searchUniversities(query: string): string[] {
  const normalized = normalizeUniversityText(query);
  if (!normalized) return UNIVERSITY_NAMES;

  const tokens = normalized.split(" ");
  return KARACHI_UNIVERSITIES.filter((university) => {
    const haystacks = [university.name, ...university.aliases].map(normalizeUniversityText);
    return haystacks.some((text) => {
      if (text.includes(normalized)) return true;
      const words = text.split(" ");
      return tokens.every((token) => words.some((word) => word.startsWith(token)));
    });
  }).map((university) => university.name);
}
