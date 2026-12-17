import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    const privatePaths = [
      "/api/:path*",
      "/dashboard/:path*",
      "/dashboard",
      "/notifications",
      "/new",
      "/settings",
      "/sign-in",
      "/sign-up",
      "/forgot-password",
      "/reset-password",
      "/verify-email",
      "/auth/:path*",
      "/projects/:projectId/edit",
    ];
    return [
      {
        // Logos and the loader never change under the same name, so browsers can keep them for a month.
        source: "/brand/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }],
      },
      // Keep account-only and transactional pages out of search results.
      ...privatePaths.map((source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }],
      })),
    ];
  },
};

export default nextConfig;
