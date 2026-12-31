"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Truck } from "lucide-react";
import { PackPicker } from "@/components/PackPicker";
import { PaymentNote } from "@/components/PaymentNote";
import { dealPhone, getBulkChat, getDealChat, getOffer, maxPacks, minPacks, money, type Deal } from "@/lib/deals";
import type { Quote } from "@/lib/topmed";

export function DealCheckout({ deal }: { deal: Deal }) {
  const [quote, setQuote] = useState<Quote | null>();
  const [packs, setPacks] = useState(minPacks);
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
      if (Number.isInteger(selected) && selected >= minPacks && selected <= maxPacks) {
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
  const limit = quote?.available ? quote.stock : minPacks;
  const available = quote?.available === true && packs <= limit;
  const price = quote?.packAgorot ?? deal.packAgorot;
  const offer = getOffer({ ...deal, packAgorot: price }, packs);
  return (
    <div className="space-y-4 scroll-mt-36" id="order">
      <div className="rounded-2xl bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-black">כמה מארזים תרצו?</h2>
          <span className="promo-sticker discount">{offer.discount}% הנחה</span>
        </div>
        <p className="mt-2 font-bold text-violet-800">עוד מארז? עוד 5% הנחה על כל ההזמנה!</p>
        <div className="mt-4">
          <PackPicker packs={packs} limit={limit} onChange={setPacks} />
          <p className="mt-2 text-center font-bold text-emerald-800" aria-live="polite">{offer.details} בסך הכול</p>
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
          <span className="text-slate-600">
            {quote?.available && limit < maxPacks ? `זמינים עד ${limit} מארזים` : `עד ${maxPacks} מארזים · 50% הנחה`}
          </span>
          <a className="text-emerald-800 underline underline-offset-4" href={getBulkChat(deal)} target="_blank" rel="noreferrer">הזמנה גדולה בוואטסאפ</a>
        </div>
        <h3 className="mt-5 text-lg font-black">סיכום ההזמנה · כל המחירים כוללים מע״מ</h3>
        <dl className="mt-3 space-y-3 text-zinc-800">
          <div className="flex justify-between gap-3">
            <dt>{quote ? "מחיר למארז לפני הנחה" : "מחיר אחרון למארז לבדיקה"}</dt>
            <dd dir="ltr">{money(price)}</dd>
          </div>
          <div className="flex justify-between gap-3 font-bold text-violet-800"><dt>מחיר למארז אחרי הנחה</dt><dd dir="ltr">{money(offer.perPack)}</dd></div>
          <div className="flex justify-between gap-3"><dt>{packs} מארזים לפני ההנחה</dt><dd dir="ltr">{money(offer.regular)}</dd></div>
          <div className="flex justify-between gap-3 font-bold text-emerald-900"><dt>חיסכון של {offer.discount}%</dt><dd dir="ltr">{money(offer.regular - offer.total)}</dd></div>
          <div className="flex justify-between gap-3"><dt className="flex items-center gap-2"><Truck className="size-5" aria-hidden="true" /> משלוח חינם</dt><dd>₪0.00</dd></div>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4 font-black">
            <dt>סה״כ לתשלום<span className="block text-sm text-emerald-800">מחיר סופי כולל מע״מ ומשלוח</span></dt>
            <dd className="text-3xl text-emerald-900" dir="ltr" aria-live="polite">{money(offer.total)}</dd>
          </div>
        </dl>
      </div>
      <section aria-live="polite" className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8">
        {available ? (
          <>
            <h2 className="text-2xl font-black">תשלום מהיר בשני צעדים</h2>
            <p className="mt-2 text-sm font-bold text-emerald-800">{packs} מארזים זמינים לפי בדיקת המלאי האחרונה.</p>
            <PaymentNote category={deal.category} />
            <ol className="mt-5 list-decimal space-y-4 ps-5 leading-7 text-zinc-800">
              <li>העבירו <strong dir="ltr">{money(offer.total)}</strong> כולל מע״מ ומשלוח ב־bit או PayBox למספר <strong dir="ltr">{dealPhone}</strong>.</li>
              <li>שלחו בוואטסאפ צילום מסך של התשלום, שם וכתובת מלאה.</li>
            </ol>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-black">{loading ? "בודקים מלאי ומחיר" : "בירור זמינות"}</h2>
            <p className="mt-4 leading-8">
              {loading && `רגע, אנחנו בודקים שיש ${packs} מארזים במלאי.`}
              {quote?.available && `המלאי השתנה. בחרו עד ${limit} מארזים או פנו אלינו בוואטסאפ.`}
              {quote?.available === false && "הדיל דורש בירור לפני התשלום. כתבו לנו ונבדוק מה זמין."}
              {quote === null && "לא הצלחנו לאמת את המלאי. בדקו שוב או פנו אלינו בוואטסאפ."}
            </p>
          </>
        )}
        {!available && !loading && <button type="button" onClick={() => { setQuote(undefined); check(); }} className="mt-4 font-bold text-emerald-800 underline">בדיקה חוזרת</button>}
        <a href={getDealChat(deal, offer, available)} target="_blank" rel="noreferrer" className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-center font-bold text-white hover:bg-emerald-900">
          <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
          {available ? "שליחת אישור בוואטסאפ" : "בירור זמינות בוואטסאפ"}
        </a>
        {available && <p className="mt-4 text-lg font-black text-emerald-900">אחרי האישור, השליח בדרך אליכם מהמחסן. לבית או לעבודה, בחינם ומכל הלב!</p>}
        <p className="mt-4 text-sm leading-6 text-zinc-600">לשאלות או ביטול, פנו לצוות וואשופ בוואטסאפ. <Link href="/terms" className="underline">תנאי הרכישה</Link></p>
      </section>
    </div>
  );
}
