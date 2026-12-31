import type { Metadata } from "next";
import Link from "next/link";
import { DealCatalog } from "@/components/DealCatalog";
import { siteConfig } from "@/lib/site";
import { deals, getOffer } from "@/lib/deals";

const title = "דילים בישראל על מארזים עד 50% הנחה | וואשופ";
const description = "מבצעים על חיתולי בד, מגבונים, מוצרי תינוקות, טיפוח והיגיינה. שני מארזים ב־10% הנחה ועוד 5% לכל מארז נוסף עד 50%. מחיר סופי כולל מע״מ ומשלוח חינם.";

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
      <nav id="deal-categories" aria-label="כל המארזים" className="mx-auto max-w-7xl scroll-mt-36 space-y-4 px-4 py-10">
        <h2 className="text-2xl font-black">כל המארזים לפי קטגוריה</h2>
        {Array.from(new Set(deals.map((deal) => deal.category))).map((category) => (
          <details key={category} className="rounded-xl border border-emerald-200 p-4">
            <summary className="cursor-pointer font-bold text-emerald-900">{category}</summary>
            <ul className="mt-3 grid gap-2 md:grid-cols-2">
              {deals.filter((deal) => deal.category === category).map((deal) => (
                <li key={deal.id}><Link className="inline-block py-1 text-emerald-800 underline underline-offset-4" href={`/deals/${deal.id}`}>{getOffer(deal).title}</Link></li>
              ))}
            </ul>
          </details>
        ))}
      </nav>
    </>
  );
}
