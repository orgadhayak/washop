import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { dealStory } from "@/lib/dealImages";
import { notFound } from "next/navigation";
import { FacebookLink } from "@/components/FacebookLink";
import { siteConfig } from "@/lib/site";
import { DealCheckout } from "@/components/DealCheckout";
import { canOrderDirectly, deals, getOffer } from "@/lib/deals";

type Props = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export function generateStaticParams() {
  return deals.map(({ id }) => ({ id }));
}

async function findDeal(params: Props["params"]) {
  const { id } = await params;
  const deal = deals.find((item) => item.id === id);
  if (!deal) notFound();
  return deal;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const deal = await findDeal(params);
  const offer = getOffer(deal);
  const story = dealStory(deal);
  const title = `${offer.title} | דיל זוגי בוואשופ`;
  const description = `שני מארזים של ${deal.name}, ${offer.quantity} בסך הכול. 10% הנחה ומשלוח חינם. בדקו מחיר סופי כולל מע״מ ומלאי עדכני. ${canOrderDirectly(deal) ? "תשלום ב־bit או PayBox." : "לבדיקת זמינות בוואטסאפ."}`;
  const url = `/deals/${deal.id}`;
  const images = story.src ? [{ url: story.src, alt: story.alt }] : [siteConfig.ogImage];
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, siteName: siteConfig.name, type: "website", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export default async function DealPage({ params }: Props) {
  const deal = await findDeal(params);
  const offer = getOffer(deal);
  const story = dealStory(deal);
  const sameCategory = deals.filter((item) => item.category === deal.category && item.id !== deal.id);
  const related = sameCategory.sort((a, b) => Number(b.unit === deal.unit) - Number(a.unit === deal.unit)).slice(0, 3);
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-14">
      <Link className="font-bold text-emerald-800 underline underline-offset-4" href="/deals">כל הדילים של וואשופ</Link>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <article className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
          <p className="font-bold text-emerald-800">{deal.category} · מק״ט {deal.id}</p>
          <h1 className="mt-3 text-3xl font-black leading-tight text-zinc-950 [overflow-wrap:anywhere]">{deal.name}</h1>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="promo-sticker discount">10% הנחה</span>
            <span className="promo-sticker shipping">משלוח חינם</span>
          </div>
          {story.src && (
            <figure className="mt-4">
              <Image src={story.src} alt={story.alt} width={640} height={480} className="h-36 w-full rounded-xl object-contain sm:h-52" />
              <figcaption className="mt-2 text-xs text-zinc-600">
                {deal.id === "96409" ? (
                  <>© Raimond Spekking · <a href="https://commons.wikimedia.org/wiki/File:Duracell_DL2032_Coin_cell-1231.jpg" className="underline">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline">CC BY-SA 4.0</a> · התמונה הוקטנה והומרה ל־WebP</>
                ) : "תמונה להמחשה"}
              </figcaption>
            </figure>
          )}
          <h2 className="mt-5 text-xl font-black text-violet-800">{story.headline}</h2>
          <p className="mt-1 text-base leading-7 text-zinc-700">{story.copy}</p>
          <p className="mt-3 text-xl font-black text-emerald-900">{offer.quantity} בדיל הכפול</p>
          <p className="mt-4 text-lg leading-8">
            מקבלים שני מארזים של אותו דגם{deal.count ? `, בכל מארז ${deal.count} ${deal.unit}` : ""}.
            {deal.id === "65082" && " בכל חבילה 64 מגבונים, ובסך הכול 512 מגבונים."}
            {deal.id === "97002" && " בכל חבילה 120 פדים, ובסך הכול 720 פדים."}
            {deal.id === "1819" && " בכל חבילה 80 פדים, ובסך הכול 480 פדים."}
            {deal.id === "1833" && " כל ערכה כוללת גם מכשיר פדי, שני מכשירים בסך הכול."}
            {deal.id === "9106" && " בכל ערכה בקבוק אחד, שני בקבוקים בסך הכול."}
          </p>
        </article>
        <DealCheckout key={deal.id} deal={deal} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <span className="font-bold">לעוד דילים ועדכונים</span>
        <FacebookLink />
      </div>
      <h2 className="mt-10 text-xl font-black">עוד דילים בקטגוריית {deal.category}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {related.map((item) => <li key={item.id}><Link className="block rounded-xl border border-emerald-200 p-4 font-bold text-emerald-900" href={`/deals/${item.id}`}>{getOffer(item).title}</Link></li>)}
      </ul>
    </div>
  );
}
