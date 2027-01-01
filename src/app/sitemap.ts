import type { MetadataRoute } from "next";
import { blogPosts } from "@/data/blog";
import { deals } from "@/lib/deals";
import { dealCategories } from "@/lib/dealCategories";
import { shops } from "@/data/shops";
import {
  getActiveCategoriesWithCounts,
  getCategoryLastModified,
} from "@/lib/category-stats";
import { siteConfig } from "@/lib/site";

const staticRoutes = [
  { route: "", priority: 1, lastModified: "2026-12-31" },
  { route: "/deals", priority: 0.9, lastModified: "2026-12-31" },
  { route: "/global", priority: 0.8, lastModified: "2026-12-31" },
  { route: "/shops", priority: 0.7, lastModified: "2026-12-31" },
  { route: "/add-store", priority: 0.7, lastModified: "2026-12-31" },
  { route: "/about", priority: 0.7, lastModified: "2026-12-31" },
  { route: "/contact", priority: 0.7 },
  { route: "/blog", priority: 0.7, lastModified: "2026-12-31" },
  { route: "/partners", priority: 0.7, lastModified: "2026-12-12" },
  { route: "/privacy", priority: 0.7, lastModified: "2027-01-01" },
  { route: "/terms", priority: 0.7, lastModified: "2027-01-01" },
  { route: "/returns", priority: 0.7, lastModified: "2027-01-01" },
  { route: "/accessibility", priority: 0.7 },
];

const shopTemplateLastModified = new Date("2026-08-28");
const shopContentLastModified: Record<string, Date> = {
  bumpers: new Date("2026-11-21"),
};
const categoryContentLastModified: Record<string, Date> = {
      "hair-barbers": new Date("2026-11-10"),
      "barber-equipment-accessories": new Date("2026-11-10"),
      "courses-training": new Date("2026-11-10"),
      "hair-care-products": new Date("2026-11-10"),
      "beauty-care": new Date("2026-11-10"),
      "fashion-shoes": new Date("2026-10-20"),
      "app-development": new Date("2026-11-10"),
      "website-building": new Date("2026-11-10"),
      "software-digital": new Date("2026-11-10"),
      "technical-services-businesses": new Date("2026-09-02"),
};

function getSitemapCategoryLastModified(categorySlug: string) {
  const timestamps = [
    getCategoryLastModified(categorySlug),
    categoryContentLastModified[categorySlug],
  ]
    .filter((date): date is Date => Boolean(date))
    .map((date) => date.getTime());

  return timestamps.length ? new Date(Math.max(...timestamps)) : undefined;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const activeCategories = getActiveCategoriesWithCounts();

  return [
    ...staticRoutes.map(({ route, priority, lastModified }) => ({
      url: `${siteConfig.domain}${route}`,
      ...(lastModified ? { lastModified: new Date(lastModified) } : {}),
      changeFrequency: "weekly" as const,
      priority,
    })),
    ...dealCategories.map((category) => ({
      url: `${siteConfig.domain}${category.url}`,
      lastModified: new Date("2026-12-31"),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...deals.map((deal) => ({
      url: `${siteConfig.domain}/deals/${deal.id}`,
      lastModified: new Date("2026-12-31"),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...activeCategories.map((category) => ({
      url: `${siteConfig.domain}/category/${category.slug}`,
      lastModified: getSitemapCategoryLastModified(category.slug),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...shops
      .filter((shop) => shop.status === "approved")
      .map((shop) => ({
      url: `${siteConfig.domain}/shop/${shop.slug}`,
      lastModified: new Date(
        Math.max(
          new Date(shop.updatedAt).getTime(),
          shopTemplateLastModified.getTime(),
          shopContentLastModified[shop.slug]?.getTime() ?? 0,
        ),
      ),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...blogPosts.map((post) => ({
      url: `${siteConfig.domain}/blog/${post.slug}`,
      lastModified: new Date(post.modifiedAt ?? post.publishedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
