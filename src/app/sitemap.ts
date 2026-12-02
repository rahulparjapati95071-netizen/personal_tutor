import type { MetadataRoute } from "next";
import { brandConfig } from "@/config/brand";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = brandConfig.domain;
  return [
    { url: `${baseUrl}/`, changeFrequency: "weekly", priority: 1.0 },
    { url: `${baseUrl}/login`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${baseUrl}/signup`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${baseUrl}/privacy`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/terms`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${baseUrl}/contact`, changeFrequency: "monthly", priority: 0.4 },
  ];
}
