import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      disallow: [
        "/api/",
        "/login",
        "/sign-up",
        "/new-password",
        "/new-verification",
        "/account-details/",
        "/privacy-policy",
        "terms-of-service",
        "cookie-policy",
        "safety-precautions",
      ],
    },
    sitemap: `${process.env.NEXT_PUBLIC_BASE_URL}/sitemap.xml`,
    host: process.env.NEXT_PUBLIC_BASE_URL,
  };
}
