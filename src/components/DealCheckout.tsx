"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Truck } from "lucide-react";
import { PackPicker } from "@/components/PackPicker";
import { PaymentNote } from "@/components/PaymentNote";
import { DealOrder } from "@/components/DealOrder";
import { deliveryWindow } from "@/lib/dealDelivery";
import { PaymentMark } from "@/components/PaymentMarks";
import { averageMoney, currentOffer, transferPhone, getBulkChat, getDealChat, getPaymentRequestChat, maxPacks, money, offerText, orderUnit, paymentMethods, type Deal } from "@/lib/deals";
import type { Quote } from "@/lib/topmed";

export function DealCheckout({ deal }: { deal: Deal }) {
  const [quote, setQuote] = useState<Quote | null>();
  const [selectedPacks, setPacks] = useState<number>();
  const [completed, setCompleted] = useState(false);
  const request = useRef<AbortController | null>(null);
  const check = useCallback(() => {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    fetch(`/api/deal-quote?id=${deal.id}&fresh=1`, {
      cache: "no-store", signal: controller.signal,
    })
      .then((response) => response.ok ? response.json() : null)
      .then((result) => {
        if (!controller.signal.aborted) setQuote(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setQuote(null);
      });
  }, [deal.id]);

  useEffect(() => {
    const refresh = () => {
      setQuote(undefined);
      if (document.hidden) {
        request.current?.abort();
      } else {
        check();
      }
    };
    const frame = requestAnimationFrame(() => {
      const selected = Number(new URLSearchParams(window.location.search).get("packs"));
      if (Number.isInteger(selected) && selected >= 2 && selected <= maxPacks) {
        setPacks(selected);
      }
    });
    check();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      request.current?.abort();
      cancelAnimationFrame(frame);
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [check]);

  const loading = quote === undefined;
  const { current, minimum, offer } = currentOffer(deal, quote?.packAgorot, selectedPacks);
  const { packs } = offer;
  const limit = quote?.available ? quote.stock : minimum;
  const available = quote?.available === true && packs <= limit;
  const unit = orderUnit(deal);
  const item = deal.count === 1 ? "ליחידה" : "למארז";
  return (
    <div className="min-w-0 space-y-4 scroll-mt-36" id="order">
      {!completed && <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-black">{minimum === maxPacks ? "דיל עשירייה" : `כמה ${unit} תרצו?`}</h2>
          <span className="promo-sticker discount">{offer.discount}% הנחה</span>
        </div>
        <p className="mt-2 rounded-lg bg-amber-100 px-3 py-2 font-bold text-amber-950">
          {packs > minimum ? `קיבלתם ${offer.discount}% הנחה על כל הכמות!` : offerText(current)}
        </p>
        <div className="mt-2">
          <PackPicker deal={deal} minimum={minimum} packs={packs} limit={limit} onChange={setPacks} />
          {deal.count > 1 && <p className="mt-2 text-center font-bold text-emerald-800" aria-live="polite">{offer.details} בסך הכול</p>}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
          <span className="text-slate-600">
            {quote?.available && limit < maxPacks ? `עד ${limit} ${unit} במלאי` : `עד ${maxPacks} ${unit} להזמנה`}
          </span>
          <a className="text-emerald-800 underline underline-offset-4" href={getBulkChat(deal)} target="_blank" rel="noreferrer">הזמנה גדולה בוואטסאפ</a>
        </div>
        <h3 className="mt-3 text-base font-black">סיכום ההזמנה · כולל מע״מ</h3>
        <dl className="mt-2 space-y-2 text-sm sm:text-base text-zinc-800">
          <div className="flex justify-between gap-3">
            <dt>{quote ? `מחיר ${item} לפני הנחה` : `מחיר אחרון ${item} לבדיקה`}</dt>
            <dd dir="ltr">{money(current.packAgorot)}</dd>
          </div>
          <div className="flex justify-between gap-3 font-bold text-violet-800"><dt>מחיר {item} אחרי הנחה</dt><dd><bdi>{averageMoney(offer.total, packs)}</bdi></dd></div>
          <div className="flex justify-between gap-3 font-bold text-emerald-900"><dt>חיסכון {item}</dt><dd><bdi>{averageMoney(offer.saving, packs)}</bdi></dd></div>
          {deal.count > 1 && (
            <div className="rounded-xl bg-emerald-50 p-2 text-sm">
              <dt className="font-bold">לכל יחידה במארז · {deal.count} {deal.unit} במארז</dt>
              <dd className="mt-1 flex flex-wrap justify-between gap-2">
                <span>אחרי הנחה <bdi>{averageMoney(offer.total, offer.itemCount)}</bdi></span>
                <span className="font-bold text-emerald-900">חיסכון <bdi>{averageMoney(offer.saving, offer.itemCount)}</bdi></span>
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-3"><dt>{offer.label} לפני ההנחה</dt><dd dir="ltr">{money(offer.regular)}</dd></div>
          <div className="flex justify-between gap-3 font-bold text-emerald-900"><dt>חיסכון כולל ({offer.discount}%)</dt><dd dir="ltr">{money(offer.saving)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="flex items-center gap-2"><Truck className="size-5" aria-hidden="true" /> משלוח חינם</dt><dd>₪0.00</dd></div>
          <div className="flex flex-col items-center gap-1 rounded-xl bg-emerald-50 px-3 py-2 text-center font-black lg:flex-row lg:justify-between lg:gap-3 lg:text-right">
            <dt>{quote ? "סה״כ לתשלום" : "סה״כ לפי המחיר האחרון"}<span className="block text-sm text-emerald-800">אחרי הנחה · כולל מע״מ · משלוח חינם</span></dt>
            <dd className="text-2xl font-black text-emerald-900" dir="ltr" aria-live="polite">{money(offer.total)}</dd>
          </div>
        </dl>
      </div>}
      <DealOrder id={deal.id} offer={offer} available={available} refresh={check} onComplete={() => setCompleted(true)} />
      {!completed && <section aria-live="polite" className="product-checkout rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5">
        {available ? (
          <>
            <h2 className="text-xl font-black">איך נוח לכם לשלם?</h2>
            <p className="mt-2 text-sm font-bold text-emerald-800">{offer.label} במלאי · משלוח חינם בישראל תוך {deliveryWindow} לאחר התשלום.</p>
            <div className="mt-3 rounded-xl bg-indigo-50 p-3 sm:p-4">
              <h3 className="font-black text-indigo-950">קבלו בקשת תשלום מאיתנו</h3>
              <p className="mt-1 text-sm leading-6">
                בחרו איך לשלם ושלחו את ההודעה המוכנה בוואטסאפ. נשלח לכם בקשת תשלום בסך <bdi dir="ltr" className="font-black">{money(offer.total)}</bdi> לפי הבחירה שלכם.
              </p>
              <div className="mt-3 grid grid-cols-3 gap-1.5 sm:gap-2">
                {paymentMethods.map((method) => (
                  <a key={method} href={getPaymentRequestChat(deal, offer, method)} target="_blank" rel="noreferrer"
                    aria-label={method === "העברה בנקאית" ? "בקשת תשלום בהעברה בנקאית דרך וואטסאפ" : `בקשת תשלום ב־${method} דרך וואטסאפ`}
                    className="flex min-h-24 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border border-indigo-200 bg-white px-1 py-2 text-center text-xs font-bold text-indigo-800 hover:border-indigo-600 focus-visible:outline-2 focus-visible:outline-indigo-700 sm:text-sm">
                    <span className="flex min-h-12 max-w-full items-center"><PaymentMark method={method} /></span>
                    <span>בקשת תשלום</span>
                  </a>
                ))}
              </div>
              <p className="mt-2 text-sm leading-6">בהעברה בנקאית תקבלו את פרטי החשבון בוואטסאפ. אחרי התשלום שלחו שם מלא וכתובת למשלוח באותו צ׳אט.</p>
            </div>
            <h3 className="mt-5 font-black">מעדיפים להעביר ישירות?</h3>
            <ol className="mt-3 list-decimal space-y-2 ps-5 leading-6 text-zinc-800">
              <li>העבירו <strong dir="ltr">{money(offer.total)}</strong> כולל מע״מ ומשלוח ב־bit או PayBox למספר <strong dir="ltr">{transferPhone}</strong>.</li>
              <li>שלחו בוואטסאפ צילום מסך של התשלום, שם וכתובת מלאה.</li>
            </ol>
          </>
        ) : (
          <>
            <h2 className="text-xl font-black">{loading ? "בודקים מלאי ומחיר" : "בירור זמינות"}</h2>
            <p className="mt-4 leading-8">
              {loading && `רגע, אנחנו בודקים שיש ${offer.label} במלאי.`}
              {quote?.available && `המלאי השתנה. בחרו עד ${limit} ${unit} או פנו אלינו בוואטסאפ.`}
              {quote?.available === false && "הדיל דורש בירור לפני התשלום. כתבו לנו ונבדוק מה זמין."}
              {quote === null && "לא הצלחנו לאמת את המלאי. בדקו שוב או פנו אלינו בוואטסאפ."}
            </p>
          </>
        )}
        {!available && !loading && <button type="button" onClick={() => { setQuote(undefined); check(); }} className="mt-4 font-bold text-emerald-800 underline">בדיקה חוזרת</button>}
        <a href={getDealChat(deal, offer, available)} target="_blank" rel="noreferrer" className="mt-4 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-center font-bold text-white hover:bg-emerald-900">
          <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
          {available ? "שליחת אישור בוואטסאפ" : "בירור זמינות בוואטסאפ"}
        </a>
        {available && <PaymentNote category={deal.category} />}
        {available && <p className="mt-4 text-lg font-black text-emerald-900">אחרי האישור, השליח בדרך אליכם מהמחסן. לבית או לעבודה, בחינם ומכל הלב!</p>}
        <p className="mt-4 text-sm leading-6 text-zinc-600">לשאלות או ביטול, פנו לצוות וואשופ בוואטסאפ. <Link href="/terms" className="underline">תנאי הרכישה</Link> · <Link href="/returns" className="underline">החזרות</Link></p>
      </section>}
    </div>
  );
}
