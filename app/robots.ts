import type { MetadataRoute } from "next";

const siteUrl = "https://www.cinemorastudios.agency";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: ["/api/", "/insights", "/admin", "/cms", "/studio.js"] },
      {
        userAgent: [
          "GPTBot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "ClaudeBot",
          "Claude-SearchBot",
          "Claude-User",
          "Claude-Web",
          "anthropic-ai",
          "PerplexityBot",
          "Perplexity-User",
          "Google-Extended",
          "GoogleOther",
          "Applebot",
          "Applebot-Extended",
          "Amazonbot",
          "CCBot",
          "cohere-ai",
          "Meta-ExternalAgent",
          "Bytespider",
          "DuckAssistBot",
          "Diffbot",
        ],
        allow: "/", disallow: ["/api/", "/insights", "/admin", "/cms", "/studio.js"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
