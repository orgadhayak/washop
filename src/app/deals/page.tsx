import type { Metadata } from "next";
import Link from "next/link";
import { DealCatalog } from "@/components/DealCatalog";
import { deals, getOffer } from "@/lib/deals";

export const metadata: Metadata = {
  title: "דילים על מארזים כפולים בוואשופ",
  description: "שני מארזים מאותו מוצר ב־10% הנחה ומשלוח חינם. בחרו דיל, בדקו את הכמות והמחיר הסופי ושלמו ב־bit או PayBox.",
  alternates: { canonical: "/deals" },
};

export default function DealsPage() {
  return (
    <>
      <DealCatalog full />
      <nav aria-label="כל המארזים" className="mx-auto max-w-7xl space-y-4 px-4 py-10">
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
