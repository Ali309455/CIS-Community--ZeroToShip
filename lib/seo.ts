// Central SEO constants. Everything that needs the public origin reads it here,
// so a custom domain later only requires setting NEXT_PUBLIC_SITE_URL.

const configured = process.env.NEXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "");

export const SITE_URL = (configured || "https://peer-build.vercel.app").replace(/\/+$/, "");

export const SITE_NAME = "PeerBuild";

export const SITE_TITLE = "PeerBuild — Student projects and open roles on campus";

export const SITE_DESCRIPTION =
  "PeerBuild is the campus project directory where students post side-projects and open roles, and find teammates with the skills to build them.";

export const SITE_KEYWORDS = [
  "PeerBuild",
  "student projects",
  "campus projects",
  "student side projects",
  "find teammates",
  "student collaboration",
  "project directory",
  "open roles",
  "university projects",
  "student developers",
  "build a team",
];

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Collapse whitespace and cut a description to a search-result friendly length. */
export function trimDescription(value: string, max = 160) {
  const text = value.replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/[\s,.;:!?-]+$/, "")}…`;
}

/** Safe to inject into a <script type="application/ld+json"> tag. */
export function jsonLdString(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
