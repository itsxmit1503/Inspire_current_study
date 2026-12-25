import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/q8v-k2m9-z4x7", "/q8v-k2m9-z4x7/", "/api/", "/dashboard"],
      },
    ],
    sitemap: "https://inspirecurrentstudy.in/sitemap.xml",
  };
}
