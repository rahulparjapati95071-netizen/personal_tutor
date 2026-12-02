import type { MetadataRoute } from "next";
import { brandConfig } from "@/config/brand";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/login", "/signup", "/privacy", "/terms", "/contact"],
        disallow: [
          "/dashboard",
          "/onboarding",
          "/subjects",
          "/teacher",
          "/practice",
          "/tests",
          "/planner",
          "/progress",
          "/saved",
          "/billing",
          "/settings",
          "/admin",
          "/api",
        ],
      },
    ],
    sitemap: `${brandConfig.domain}/sitemap.xml`,
  };
}
