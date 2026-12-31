"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { MessageCircle, Truck } from "lucide-react";
import { PaymentMarks } from "@/components/PaymentMarks";
import { dealPhone, getOffer, money, type Deal } from "@/lib/deals";
import type { Quote } from "@/lib/topmed";

export function DealCheckout({ deal }: { deal: Deal }) {
  const [quote, setQuote] = useState<Quote | null>();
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
    check();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      request.current?.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [check]);

  const loading = quote === undefined;
  const available = quote?.available === true;
  const price = quote?.packAgorot ?? deal.packAgorot;
  const offer = getOffer({ ...deal, available, packAgorot: price });
  return (
    <div className="space-y-4">
        <div className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="text-xl font-black">{quote ? "מחיר הדיל" : "מחיר אחרון לבדיקה"}</h2>
          <dl className="mt-6 space-y-3 text-zinc-800">
            <div className="flex justify-between gap-3"><dt>מחיר למארז אחד</dt><dd dir="ltr">{money(price)}</dd></div>
            <div className="flex justify-between gap-3"><dt>שני מארזים לפני ההנחה</dt><dd dir="ltr">{money(offer.regular)}</dd></div>
            <div className="flex justify-between gap-3 font-bold text-emerald-900"><dt>חיסכון של 10%</dt><dd dir="ltr">{money(offer.regular - offer.total)}</dd></div>
            <div className="flex justify-between gap-3"><dt className="flex items-center gap-2"><Truck className="size-5" aria-hidden="true" /> משלוח חינם</dt><dd>₪0.00</dd></div>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-emerald-200 pt-4 font-black"><dt>מחיר סופי כולל מע״מ</dt><dd className="text-3xl text-emerald-900" dir="ltr">{money(offer.total)}</dd></div>
          </dl>
        </div>
        <section aria-live="polite" className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8">
          {available ? (
            <>
              <h2 className="text-2xl font-black">תשלום מהיר בשני צעדים</h2>
              <p className="mt-2 text-sm font-bold text-emerald-800">יש שני מארזים במלאי לפי הבדיקה האחרונה.</p>
              <p className="mt-1 font-bold text-zinc-700">טק טק, בלי להזין אשראי באתר.</p>
              <div className="mt-4"><PaymentMarks /></div>
              <ol className="mt-5 list-decimal space-y-4 ps-5 leading-7 text-zinc-800">
                <li>העבירו <strong dir="ltr">{money(offer.total)}</strong> כולל מע״מ ב־bit או PayBox למספר <strong dir="ltr">{dealPhone}</strong>.</li>
                <li>שלחו בוואטסאפ צילום מסך של התשלום, שם וכתובת מלאה.</li>
              </ol>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-black">{loading ? "בודקים מלאי ומחיר" : "בירור זמינות"}</h2>
              <p className="mt-4 leading-8">{loading ? "רגע, אנחנו בודקים שיש שני מארזים במלאי." : quote?.available === false ? "הדיל דורש בירור לפני התשלום. כתבו לנו ונבדוק מה זמין." : "לא הצלחנו לאמת את המלאי. בדקו שוב או פנו אלינו בוואטסאפ."}</p>
            </>
          )}
          {!available && !loading && <button type="button" onClick={() => { setQuote(undefined); check(); }} className="mt-4 font-bold text-emerald-800 underline">בדיקה חוזרת</button>}
          <a href={offer.chat} target="_blank" rel="noreferrer" className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 py-3 text-center font-bold text-white hover:bg-emerald-900">
            <MessageCircle className="size-5 shrink-0" aria-hidden="true" />
            {available ? "שליחת אישור בוואטסאפ" : "בירור זמינות בוואטסאפ"}
          </a>
          {available && <p className="mt-4 text-lg font-black text-emerald-900">אחרי האישור, השליח בדרך אליכם מהמחסן. לבית או לעבודה, בחינם ומכל הלב!</p>}
          <p className="mt-4 text-sm leading-6 text-zinc-600">לשאלות, הזמנה בכמות גדולה או ביטול, פנו לצוות וואשופ בוואטסאפ. <Link href="/terms" className="underline">תנאי הרכישה</Link></p>
        </section>
    </div>
  );
}
