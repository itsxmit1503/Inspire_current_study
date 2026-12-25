import type { MetadataRoute } from "next";

const BASE_URL = "https://inspirecurrentstudy.in";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/", priority: 1.0, changeFrequency: "daily" as const },
    { path: "/current-affairs", priority: 0.9, changeFrequency: "daily" as const },
    { path: "/test-series", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/typing-test", priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/typing-test/plans", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/ebooks", priority: 0.85, changeFrequency: "weekly" as const },
    { path: "/quiz", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/exams", priority: 0.85, changeFrequency: "daily" as const },
    { path: "/about", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/contact", priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/privacy-policy", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/terms", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/refund-policy", priority: 0.4, changeFrequency: "yearly" as const },
    { path: "/disclaimer", priority: 0.4, changeFrequency: "yearly" as const },
  ];

  const lastModified = new Date("2026-12-25");

  return routes.map((r) => ({
    url: `${BASE_URL}${r.path}`,
    lastModified,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));
}
