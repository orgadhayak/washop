"use client";

import { useEffect, useRef, useState } from "react";
import { averageMoney, currentOffer, increasedDiscount, maxPacks, money, type Deal } from "@/lib/deals";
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

export function useDealQuote(deal: Deal) {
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
  return { quote, marker };
}

export function DealPrice({ deal }: { deal: Deal }) {
  const { quote, marker } = useDealQuote(deal);
  const { offer, minimum } = currentOffer(deal, quote?.packAgorot);
  const status = quote?.available ? "לפרטי הדיל" : "בירור זמינות";
  return (
    <>
      <span className="board-quantity">{offer.label} <span className="board-mobile-discount">{offer.discount}% הנחה</span>
        {minimum < maxPacks && (!quote || quote.stock > minimum) && (
          <small>עוד {deal.count === 1 ? "יחידה אחת" : "מארז אחד"}? {increasedDiscount}% על הכול</small>
        )}
      </span>
      <del dir="ltr">{money(offer.regular)}</del>
      <span className="board-discount">{offer.discount}% הנחה
        <small>ליחידה <bdi>{averageMoney(offer.saving, offer.itemCount)}</bdi></small>
        <small>חיסכון כולל <bdi dir="ltr">{money(offer.saving)}</bdi></small>
      </span>
      <strong dir="ltr">{money(offer.total)}<small dir="rtl" className="block text-xs font-medium">{quote ? "מחיר סופי" : "מחיר אחרון"} כולל מע״מ</small></strong>
      <span ref={marker} className="board-status" data-inquiry={!quote?.available}>{status} ←</span>
    </>
  );
}
