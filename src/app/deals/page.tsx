import type { Metadata } from "next";
import Link from "next/link";
import { DealCatalog } from "@/components/DealCatalog";
import { siteConfig } from "@/lib/site";
import { dealCategories } from "@/lib/dealCategories";

const title = "דילים בישראל על יחידות ומארזים עד 50% הנחה | וואשופ";
const description = "מבצעים על חיתולי בד, מגבונים, מוצרי תינוקות, טיפוח והיגיינה. שלישיות, עשיריות ומארזים בהנחה של עד 50%. מחיר סופי כולל מע״מ ומשלוח חינם.";

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  openGraph: { title, description, siteName: siteConfig.name, url: "/deals", images: [siteConfig.ogImage] },
  twitter: { card: "summary_large_image", title, description, images: [siteConfig.ogImage] },
  alternates: { canonical: "/deals" },
};

export default function DealsPage() {
  return (
    <>
      <DealCatalog full />
      <section className="mx-auto max-w-7xl px-4 pt-10">
        <h2 className="text-2xl font-black">דילים לפי מה שצריך בבית</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <Link href="/deals/804" className="rounded-2xl bg-amber-50 p-5 font-bold text-amber-950">חיתולי טטרה מבד · 12 חיתולים בשני מארזים</Link>
          <Link href="/deals/65082" className="rounded-2xl bg-violet-100 p-5 font-bold text-violet-950">מגבוני קמיל בלו · 8 חבילות של 64 מגבונים</Link>
          <Link href="/deals/71045" className="rounded-2xl bg-teal-50 p-5 font-bold text-teal-950">מברשות שיניים WISDOM · שתי שלישיות</Link>
        </div>
      </section>
      <nav id="all-categories" aria-label="כל קטגוריות הדילים" className="mx-auto max-w-7xl scroll-mt-36 space-y-4 px-4 py-10">
        <h2 className="text-2xl font-black">כל קטגוריות הדילים</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {dealCategories.map((category) => (
            <Link href={category.url} key={category.slug} className="deal-category-tile rounded-2xl p-5" prefetch={false}>
              <h3 className="text-xl font-black">{category.name} · {category.deals.length} דילים</h3>
              <p className="mt-2 text-sm leading-6">{category.intro}</p>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
