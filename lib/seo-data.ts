import { cache } from "react";
import { getProjectById } from "@/server/services/project.service";
import { getUserProfile } from "@/server/services/profile.service";

// generateMetadata and the layout render in the same request. React's cache
// keeps each database lookup to a single call per request.
export const getProjectForSeo = cache(getProjectById);
export const getUserForSeo = cache(getUserProfile);
