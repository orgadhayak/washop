import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { dealImages } from "@/lib/dealImages";
import { notFound } from "next/navigation";
import { MessageCircle, Truck } from "lucide-react";
import { PaymentMarks } from "@/components/DealCatalog";
import { deals, dealPhone, getOffer, money } from "@/lib/deals";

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
  const title = `${offer.title} | דיל זוגי בוואשופ`;
  const description = `שני מארזים של ${deal.name}, ${offer.quantity} בסך הכול. ${money(offer.total)} אחרי 10% הנחה, כולל משלוח חינם. ${deal.available ? "תשלום ב־bit או PayBox." : "לבדיקת זמינות בוואטסאפ."}`;
  const url = `/deals/${deal.id}`;
  return { title: { absolute: title }, description, alternates: { canonical: url }, openGraph: { title, description, url, type: "website" } };
}

export default async function DealPage({ params }: Props) {
  const deal = await findDeal(params);
  const offer = getOffer(deal);
  const related = deals.filter((item) => item.category === deal.category && item.id !== deal.id && item.available).slice(0, 3);
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-14">
      <Link className="font-bold text-emerald-800 underline underline-offset-4" href="/deals">כל הדילים של וואשופ</Link>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <article className="rounded-2xl bg-emerald-50 p-6 sm:p-8">
          <p className="font-bold text-emerald-800">{deal.category} · מק״ט {deal.id}</p>
          <h1 className="mt-3 text-3xl font-black leading-tight text-zinc-950 [overflow-wrap:anywhere]">{deal.name}</h1>
          {dealImages[deal.id] && (
            <figure className="mt-4">
              <Image src={dealImages[deal.id].src} alt={dealImages[deal.id].alt} width={640} height={480} className="h-52 w-full rounded-xl object-contain" />
              <figcaption className="mt-2 text-xs text-zinc-600">
                {deal.id === "96409" ? (
                  <>© Raimond Spekking · <a href="https://commons.wikimedia.org/wiki/File:Duracell_DL2032_Coin_cell-1231.jpg" className="underline">Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" className="underline">CC BY-SA 4.0</a> · התמונה הוקטנה והומרה ל־WebP</>
                ) : "תמונה להמחשה"}
              </figcaption>
            </figure>
          )}
          <p className="mt-3 text-xl font-black text-emerald-900">{offer.quantity} בדיל הכפול</p>
          <p className="mt-4 text-lg leading-8">
            מקבלים שני מארזים של אותו דגם{deal.count ? `, בכל מארז ${deal.count} ${deal.unit}` : ""}.
            {deal.id === "65082" && " בכל חבילה 64 מגבונים, ובסך הכול 512 מגבונים."}
            {deal.id === "97002" && " בכל חבילה 120 פדים, ובסך הכול 720 פדים."}
            {deal.id === "1819" && " בכל חבילה 80 פדים, ובסך הכול 480 פדים."}
            {deal.id === "1833" && " כל ערכה כוללת גם מכשיר פדי, שני מכשירים בסך הכול."}
            {deal.id === "9106" && " בכל ערכה בקבוק אחד, שני בקבוקים בסך הכול."}
          </p>
          <dl className="mt-6 space-y-3 text-zinc-800">
            <div className="flex justify-between gap-3"><dt>מחיר למארז אחד</dt><dd dir="ltr">{money(deal.packAgorot)}</dd></div>
            <div className="flex justify-between gap-3"><dt>שני מארזים לפני ההנחה</dt><dd dir="ltr">{money(offer.regular)}</dd></div>
            <div className="flex justify-between gap-3 font-bold text-emerald-900"><dt>חיסכון של 10%</dt><dd dir="ltr">{money(offer.regular - offer.total)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="flex items-center gap-2"><Truck className="size-5" aria-hidden="true" /> משלוח חינם</dt><dd>₪0.00</dd></div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-200 pt-4 font-black"><dt>מחיר סופי</dt><dd className="text-3xl text-emerald-900" dir="ltr">{money(offer.total)}</dd></div>
          </dl>
        </article>
        <section className="rounded-2xl border border-emerald-200 p-6 sm:p-8">
          {deal.available ? (
            <>
              <h2 className="text-2xl font-black">תשלום מהיר בשני צעדים</h2>
              <p className="mt-1 font-bold text-zinc-700">טק טק, בלי להזין אשראי באתר.</p>
              <div className="mt-4"><PaymentMarks /></div>
              <ol className="mt-5 list-decimal space-y-4 ps-5 leading-7 text-zinc-800">
                <li>העבירו <strong dir="ltr">{money(offer.total)}</strong> ב־bit או PayBox למספר <strong dir="ltr">{dealPhone}</strong>.</li>
                <li>שלחו בוואטסאפ צילום מסך של התשלום, שם וכתובת מלאה.</li>
              </ol>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black">בירור זמינות</h2>
              <p className="mt-4 leading-8">פנו אלינו בוואטסאפ כדי לוודא שיש שני מארזים במלאי ולקבל פרטי תשלום.</p>
            </>
          )}
          <a href={offer.chat} target="_blank" rel="noreferrer" className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-center font-bold text-white hover:bg-emerald-900">
            <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
            {deal.available ? "שליחת אישור בוואטסאפ" : "בירור זמינות בוואטסאפ"}
          </a>
          {deal.available && <p className="mt-4 text-lg font-black text-emerald-900">אחרי האישור, השליח בדרך אליכם מהמחסן. לבית או לעבודה, בחינם ומכל הלב!</p>}
          <p className="mt-4 text-sm leading-6 text-zinc-600">לשאלות, הזמנה בכמות גדולה או ביטול, פנו לצוות וואשופ במספר <bdi dir="ltr">{dealPhone}</bdi>. <Link href="/terms" className="underline">תנאי הרכישה</Link></p>
        </section>
      </div>
      <h2 className="mt-10 text-xl font-black">עוד דילים בקטגוריית {deal.category}</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-3">
        {related.map((item) => <li key={item.id}><Link className="block rounded-xl border border-emerald-200 p-4 font-bold text-emerald-900" href={`/deals/${item.id}`}>{getOffer(item).title} · {money(getOffer(item).total)}</Link></li>)}
      </ul>
    </div>
  );
}
