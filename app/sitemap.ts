import type { MetadataRoute } from "next";

const siteUrl = "https://www.cinemorastudios.agency";

export default function sitemap(): MetadataRoute.Sitemap {

  return [
    {
      url: `${siteUrl}/ghostwriting-for-linkedin`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/podcast-distribution`,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: siteUrl + "/",
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${siteUrl}/booking`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    // The hub itself. Published articles are appended to this file at request
    // time by publication() in cloudflare/publish.mjs, reading from D1.
    {
      url: `${siteUrl}/journal`,
      changeFrequency: "weekly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/privacy-policy`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${siteUrl}/terms-of-service`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];
}
