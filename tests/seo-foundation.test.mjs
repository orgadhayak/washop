import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const requiredEvents = [
  "shop_directory_view",
  "category_view",
  "category_shop_click",
  "shop_profile_view",
  "whatsapp_seller_click",
  "add_store_start",
  "add_store_complete",
  "seller_cta_click",
  "directory_search",
  "directory_filter",
  "contact_submit",
  "language_or_global_switch",
];

test("analytics exposes the required privacy-safe events", async () => {
  const analytics = await readFile("src/lib/analytics.ts", "utf8");

  for (const eventName of requiredEvents) {
    assert.match(analytics, new RegExp(`"${eventName}"`));
  }

  const safeKeys = analytics.match(/const safePropertyKeys[\s\S]*?\);/)?.[0] ?? "";
  for (const forbiddenKey of ["email", "phone", "message", "contact_name", "search_query"]) {
    assert.doesNotMatch(safeKeys, new RegExp(`"${forbiddenKey}"`));
  }
});

test("empty categories are excluded from footer navigation", async () => {
  const footer = await readFile("src/components/Footer.tsx", "utf8");
  const layout = await readFile("src/app/layout.tsx", "utf8");
  assert.match(layout, /getActiveCategoriesWithCounts/);
  assert.match(layout, /<Footer activeCategories=/);
  assert.match(footer, /activeCategories\.map/);
  assert.doesNotMatch(footer, /categories\.slice\(/);
  assert.doesNotMatch(footer, /category-stats/);
});

test("canonical host stays HTTPS and non-www", async () => {
  const site = await readFile("src/lib/site.ts", "utf8");
  const sitemap = await readFile("src/app/sitemap.ts", "utf8");
  assert.match(site, /domain:\s*"https:\/\/washop\.co\.il"/);
  assert.match(sitemap, /siteConfig\.domain/);
});

test("discovery pages expose crawlable store profiles and measurable category clicks", async () => {
  const globalDirectory = await readFile("src/components/GlobalStoreDirectory.tsx", "utf8");
  const categoryPage = await readFile("src/app/category/[slug]/page.tsx", "utf8");
  const shopCard = await readFile("src/components/ShopCard.tsx", "utf8");

  assert.match(globalDirectory, /href=\{`\/shop\/\$\{shop\.slug\}`\}/);
  assert.match(globalDirectory, /View store profile \(Hebrew\)/);
  assert.match(categoryPage, /categorySlug=\{category\.slug\}/);
  assert.match(shopCard, /trackSafeEvent\("category_shop_click"/);
  assert.match(shopCard, /category_slug: categorySlug/);
});

test("production observability is wired into the root layout", async () => {
  const layout = await readFile("src/app/layout.tsx", "utf8");
  const llms = await readFile("public/llms.txt", "utf8");
  const llmsFull = await readFile("public/llms-full.txt", "utf8");

  assert.match(layout, /@vercel\/analytics\/next/);
  assert.match(layout, /@vercel\/speed-insights\/next/);
  assert.match(layout, /<Analytics \/>/);
  assert.match(layout, /<SpeedInsights \/>/);
  assert.match(layout, /rel="alternate" type="text\/markdown" href="\/llms\.txt"/);
  assert.match(layout, /rel="describedby" type="text\/markdown" href="\/llms\.txt"/);
  assert.match(llms, /https:\/\/washop\.co\.il\/shops/);
  assert.match(llms, /https:\/\/washop\.co\.il\/llms-full\.txt/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/global/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/shop\/navines/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/shop\/revolution-studio/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/shop\/liel-gifts-and-blocks/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/shop\/bumpers/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/blog\/hanut-virtualit-bewhatsapp/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/category\/website-building/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/category\/app-development/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/category\/local-services/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/category\/hair-barbers/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/category\/fashion-shoes/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/category\/health-lifestyle/);
  assert.match(llmsFull, /https:\/\/washop\.co\.il\/category\/sports-fitness/);
});

test("Bumpers is restored as an approved featured store", async () => {
  const shops = await readFile("src/data/shops.ts", "utf8");

  assert.match(
    shops,
    /id: "bumpers",[\s\S]*?status: "approved",\s*featured: true,[\s\S]*?updatedAt: "2026-10-20"/,
  );
});

test("the footwear category targets Bumpers' real product intent", async () => {
  const categoryPage = await readFile("src/app/category/[slug]/page.tsx", "utf8");
  const sitemap = await readFile("src/app/sitemap.ts", "utf8");

  assert.match(categoryPage, /כפכפי עיסוי ונעלי נוחות לנשים ולגברים/);
  assert.match(categoryPage, /איך בוחרים כפכפים ונעלי נוחות דרך קטלוג וואטסאפ/);
  assert.match(categoryPage, /איפה אפשר למצוא כפכפי עיסוי בוואטסאפ/);
  assert.match(categoryPage, /כפכפי עיסוי ונעלי נוחות לנשים ולגברים בוואשופ/);
  assert.match(sitemap, /"fashion-shoes": new Date\("2026-10-20"\)/);
});

test("IndexNow is configured from the production sitemap", async () => {
  const script = await readFile("scripts/indexnow-submit.mjs", "utf8");
  const keyFile = await readFile("public/ebfaa9c2c0d446219dce757c67b56df9.txt", "utf8");

  assert.equal(keyFile.trim(), "ebfaa9c2c0d446219dce757c67b56df9");
  assert.match(script, /const sitemapUrl = `\$\{siteUrl\}\/sitemap\.xml`/);
  assert.match(script, /https:\/\/api\.indexnow\.org\/indexnow/);
  assert.match(script, /urlList/);
});

test("global discovery exposes visible FAQ content as structured data", async () => {
  const globalPage = await readFile("src/app/global/page.tsx", "utf8");

  assert.match(globalPage, /Discover reviewed WhatsApp stores and shop by chat/);
  assert.match(globalPage, /"@type": "CollectionPage"/);
  assert.match(globalPage, /"@type": "BreadcrumbList"/);
  assert.match(globalPage, /globalStoreListId/);
  assert.match(globalPage, /"@type": "FAQPage"/);
  assert.match(globalPage, /faqItems\.map/);
});

test("active service categories expose useful FAQ content", async () => {
  const categoryPage = await readFile("src/app/category/[slug]/page.tsx", "utf8");

  assert.match(categoryPage, /faqs: Array/);
  assert.match(categoryPage, /פיתוח ווב או אפליקציה/);
  assert.match(categoryPage, /שאלות נפוצות בקטגוריה/);
  assert.match(categoryPage, /"@type": "CollectionPage"/);
  assert.match(categoryPage, /inLanguage: "he-IL"/);
  assert.match(categoryPage, /"@type": "FAQPage"/);
});

test("the blog index exposes crawlable collection metadata", async () => {
  const blog = await readFile("src/app/blog/page.tsx", "utf8");

  assert.match(blog, /CollectionPage/);
  assert.match(blog, /ItemList/);
  assert.match(blog, /BreadcrumbList/);
});

test("the homepage structured data exposes the real directory search action", async () => {
  const home = await readFile("src/app/page.tsx", "utf8");

  assert.match(home, /"@type": "SearchAction"/);
  assert.match(home, /urlTemplate: `\$\{siteConfig\.domain\}\/shops\?q=\{search_term_string\}`/);
  assert.match(home, /query-input/);
});

test("hidden shops are excluded from public routes and sitemap entries", async () => {
  const shops = await readFile("src/data/shops.ts", "utf8");
  const shopPage = await readFile("src/app/shop/[slug]/page.tsx", "utf8");
  const sitemap = await readFile("src/app/sitemap.ts", "utf8");

  assert.match(shops, /export type ShopStatus = "approved" \| "pending" \| "hidden"/);
  assert.match(shops, /export function getShopBySlug\(slug: string\) \{\s*return approvedShops\.find/s);
  assert.match(shopPage, /return approvedShops\.map\(\(shop\) => \(\{ slug: shop\.slug \}\)\)/);
  assert.match(sitemap, /\.filter\(\(shop\) => shop\.status === "approved"\)/);
});

test("approved shop pages expose grounded local-business entity data", async () => {
  const shopPage = await readFile("src/app/shop/[slug]/page.tsx", "utf8");

  assert.match(shopPage, /"@type": "LocalBusiness"/);
  assert.match(shopPage, /"@id": `\$\{shopUrl\}#business`/);
  assert.match(shopPage, /areaServed: \[/);
  assert.match(shopPage, /knowsAbout: \[\.\.\.shopCategories, \.\.\.shop\.tags\]/);
  assert.match(shopPage, /availableLanguage: shop\.languages/);
});

test("the app development category reflects its Search Console web-development intent", async () => {
  const categoryPage = await readFile("src/app/category/[slug]/page.tsx", "utf8");

  assert.match(categoryPage, /heading: "פיתוח ווב ואפליקציות לעסקים"/);
  assert.match(categoryPage, /פיתוח ווב, אפליקציות וכלים דיגיטליים/);
  assert.match(categoryPage, /פיתוח ווב ואפליקציות לעסקים דרך וואטסאפ בוואשופ/);
});

test("the website category reflects its portal-building Search Console intent", async () => {
  const categoryPage = await readFile("src/app/category/[slug]/page.tsx", "utf8");

  assert.match(categoryPage, /heading: "בניית אתרים ופורטלי ווב לעסקים"/);
  assert.match(categoryPage, /בניית אתרים, פורטלי ווב, דפי נחיתה/);
  assert.match(categoryPage, /מה כוללת בניית פורטל ווב לעסק/);
  assert.match(categoryPage, /בניית אתרים ופורטלי ווב לעסקים דרך וואטסאפ בוואשופ/);
});

test("the technical services category has a distinct support intent", async () => {
  const categoryPage = await readFile("src/app/category/[slug]/page.tsx", "utf8");

  assert.match(categoryPage, /תמיכה טכנית ופתרון תקלות דיגיטליות לעסקים/);
  assert.match(categoryPage, /תמיכה טכנית, פתרון תקלות ותחזוקת כלים דיגיטליים/);
  assert.match(categoryPage, /מה כוללת תמיכה טכנית לעסק/);
  assert.match(categoryPage, /תמיכה טכנית ופתרון תקלות דיגיטליות לעסקים דרך וואטסאפ בוואשופ/);
});

test("the site description covers the homepage online-store synonym", async () => {
  const siteConfig = await readFile("src/lib/site.ts", "utf8");

  assert.match(siteConfig, /חנויות וירטואליות, חנויות מקוונות וקטלוגים בוואטסאפ/);
});

test("the homepage title and primary heading match observed online-store intent", async () => {
  const home = await readFile("src/app/page.tsx", "utf8");

  const site = await readFile("src/lib/site.ts", "utf8");
  assert.match(site, /title: "וואשופ - כל חנויות הוואטסאפ הכי טובות בישראל \| דילים ומשלוח חינם"/);
  assert.match(home, /absolute: siteConfig.title/);
  assert.match(home, /חנויות וירטואליות ועסקים בישראל/);
});

test("the virtual-store guide owns the observed online-store intent", async () => {
  const blog = await readFile("src/data/blog.ts", "utf8");

  assert.match(blog, /title: "איך פותחים חנות מקוונת או וירטואלית בוואטסאפ\?"/);
  assert.match(blog, /metaTitle: "חנות מקוונת או וירטואלית בוואטסאפ: איך מתחילים\? \| וואשופ"/);
});

test("the sitemap records editorial freshness for recently improved categories", async () => {
  const sitemap = await readFile("src/app/sitemap.ts", "utf8");

  assert.match(sitemap, /categoryContentLastModified/);
  assert.match(sitemap, /"app-development": new Date\("2026-11-10"\)/);
  assert.match(sitemap, /"website-building": new Date\("2026-11-10"\)/);
  assert.match(sitemap, /"technical-services-businesses": new Date\("2026-09-02"\)/);
  assert.match(sitemap, /getSitemapCategoryLastModified\(category\.slug\)/);
});

test("shop profiles link visitors to relevant WhatsApp store guides", async () => {
  const shopPage = await readFile("src/app/shop/[slug]/page.tsx", "utf8");

  assert.match(shopPage, /מדריכים שימושיים לחנויות וואטסאפ/);
  assert.match(shopPage, /\/blog\/synchron-katalog-melay-ben-hanuyot/);
  assert.match(shopPage, /\/blog\/taknon-hanut-virtualit/);
});
