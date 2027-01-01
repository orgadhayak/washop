import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { findDealCategory } from "@/lib/dealCategories";
import { dealStory } from "@/lib/dealImages";
import { notFound } from "next/navigation";
import { FacebookLink } from "@/components/FacebookLink";
import { siteConfig } from "@/lib/site";
import { DealRecommendations } from "@/components/DealCatalog";
import { DealCheckout } from "@/components/DealCheckout";
import { baseDiscount, canOrderDirectly, deals, getOffer, increasedDiscount, maxPacks, offerText, minimumQuantity } from "@/lib/deals";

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
  const story = dealStory(deal);
  const title = `${getOffer(deal).title} | דיל בוואשופ`;
  const description = `${deal.name} · ${offerText(deal)} מחיר סופי כולל מע״מ ומשלוח חינם. ${canOrderDirectly(deal) ? "תשלום ב־bit, ב־PayBox או בהעברה בנקאית." : "לבדיקת זמינות בוואטסאפ."}`;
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
  const story = dealStory(deal);
  const category = findDealCategory(deal.category)!;
  return (
    <>
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-7">
      <Link className="font-bold text-emerald-800 underline underline-offset-4" href="/deals">כל הדילים של וואשופ</Link>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        <article className="product-summary rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
          <p className="font-bold text-emerald-800"><Link href={category.url} className="underline underline-offset-4">{deal.category}</Link> · מק״ט {deal.id}</p>
          <h1 className="mt-2 text-xl sm:text-2xl font-black leading-tight text-zinc-950 [overflow-wrap:anywhere]">{deal.name}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="promo-sticker discount">{minimumQuantity(deal) === maxPacks ? `${baseDiscount}% הנחה` : `עד ${increasedDiscount}% הנחה`}</span>
            <span className="promo-sticker shipping">משלוח חינם</span>
          </div>
          {story.src && (
            <figure className="mt-2">
              <Image src={story.src} alt={story.alt} width={640} height={480} className="h-24 w-full rounded-xl object-contain sm:h-36" />
              <figcaption className="mt-2 text-xs text-zinc-600">
                {deal.id === "96409" ? (
                  <>© Raimond Spekking · <a href="https://commons.wikimedia.org/wiki/File:Duracell_DL2032_Coin_cell-1231.jpg" className="underline">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline">CC BY-SA 4.0</a> · התמונה הוקטנה והומרה ל־WebP</>
                ) : story.caption}
              </figcaption>
            </figure>
          )}
          <h2 className="mt-2 text-lg font-black text-violet-800">{story.headline}</h2>
          <p className="mt-1 text-base leading-6 text-zinc-700">{story.copy || category.headline}</p>
          <p className="mt-2 text-base font-bold text-emerald-900">
            {deal.count > 1 ? `בכל מארז ${deal.count} ${deal.unit}.` : ""}
            {deal.id === "65082" && " בכל חבילה 64 מגבונים."}
            {deal.id === "97002" && " בכל חבילה 120 פדים."}
            {deal.id === "1819" && " בכל חבילה 80 פדים."}
            {deal.id === "1833" && " כל ערכה כוללת גם מכשיר פדי."}
            {deal.id === "9106" && " בכל ערכה בקבוק אחד."}
          </p>
          <p className="mt-2 text-base font-bold">{offerText(deal)}</p>
          <a href="#order" className="mt-3 flex min-h-11 items-center justify-center rounded-xl bg-indigo-700 px-3 font-bold text-white md:hidden">לבחירת כמות ואופן תשלום</a>
        </article>
        <DealCheckout key={deal.id} deal={deal} />
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <span className="font-bold">לעוד דילים ועדכונים</span>
        <FacebookLink />
      </div>
      <h2 className="mt-5 text-lg font-black">עוד דילים בקטגוריית {deal.category}</h2>
      <Link href={category.url} className="mt-2 inline-block font-bold text-violet-800 underline">לכל {category.deals.length} הדילים בקטגוריה</Link>
    </div>
    <DealRecommendations id={deal.id} category={deal.category} />
    </>
  );
}
