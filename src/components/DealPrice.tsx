"use client";

import { useEffect, useRef, useState } from "react";
import { canOrderDirectly, getOffer, money, type Deal } from "@/lib/deals";
import type { Quote } from "@/lib/topmed";

const cache = new Map<string, Promise<Quote | null>>();
const pending = new Map<string, () => void>();
let running = 0;

function nextRequest() {
  if (running >= 3) return;
  const next = pending.entries().next().value;
  if (!next) return;
  pending.delete(next[0]);
  next[1]();
}

function getQuote(id: string) {
  const existing = cache.get(id);
  if (existing) return existing;
  const request = new Promise<Quote | null>((resolve) => {
    pending.set(id, async () => {
      running++;
      try {
        const result = await fetch(`/api/deal-quote?id=${id}`, { signal: AbortSignal.timeout(9000) });
        resolve(result.ok ? await result.json() : null);
      } catch {
        resolve(null);
      } finally {
        running--;
        nextRequest();
        window.setTimeout(() => cache.delete(id), 120000);
      }
    });
    nextRequest();
  });
  cache.set(id, request);
  return request;
}

export function DealPrice({ deal, row = false }: { deal: Deal; row?: boolean }) {
  const marker = useRef<HTMLSpanElement>(null);
  const [quote, setQuote] = useState<Quote | null>();
  useEffect(() => {
    const element = marker.current;
    if (!element) return;
    let active = true;
    let interval: number | undefined;
    const update = () => {
      if (!document.hidden) getQuote(deal.id).then((result) => { if (active) setQuote(result); });
    };
    const observer = new IntersectionObserver(([entry]) => {
      window.clearInterval(interval);
      if (entry.isIntersecting) {
        update();
        interval = window.setInterval(update, 130000);
      }
    });
    observer.observe(element);
    return () => {
      active = false;
      observer.disconnect();
      window.clearInterval(interval);
    };
  }, [deal.id]);
  const offer = getOffer({ ...deal, packAgorot: quote?.packAgorot ?? deal.packAgorot });
  const status = quote === null || quote?.available === false || !canOrderDirectly(deal) ? "בירור זמינות" : "לפרטי הדיל";
  if (row) return (
    <>
      <del dir="ltr">{money(offer.regular)}</del>
      <span className="board-discount">10% הנחה</span>
      <strong dir="ltr">{money(offer.total)}<small dir="rtl" className="block text-xs font-medium">{quote ? "מחיר סופי" : "מחיר אחרון"} כולל מע״מ</small></strong>
      <span ref={marker} className="board-status">{status} ←</span>
    </>
  );
  return (
    <>
      <span className="mt-auto text-xs font-bold text-slate-600">מחיר סופי כולל מע״מ{quote === null && " · לבדיקה"}</span>
      <div className="mt-1 flex flex-wrap items-baseline gap-2">
        <strong className="text-3xl font-black text-emerald-800" dir="ltr">{money(offer.total)}</strong>
        <del className="text-sm text-zinc-500" dir="ltr">{money(offer.regular)}</del>
      </div>
      <span className="deal-saving mt-2 text-sm font-bold text-emerald-800"><span className="shipping rounded-md px-1.5 py-0.5">משלוח חינם</span> <span>חיסכון <bdi dir="ltr">{money(offer.regular - offer.total)}</bdi></span></span>
      <span ref={marker} className="deal-action mt-4 rounded-xl px-3 py-3 text-center font-bold text-white">
        {status === "בירור זמינות" ? "בירור זמינות" : "פרטי הדיל ומלאי"}
      </span>
    </>
  );
}
