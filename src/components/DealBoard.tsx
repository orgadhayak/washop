"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { dealStory } from "@/lib/dealImages";
import { DealPrice } from "@/components/DealPrice";
import { getOffer, type Deal } from "@/lib/deals";

export function DealBoard({ deals }: { deals: Deal[] }) {
  const list = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [shown, setShown] = useState(24);

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (paused || hovered || !visible) return;
    const timer = window.setInterval(() => {
      const element = list.current;
      if (!element || document.hidden) return;
      const atEnd = element.scrollTop + element.clientHeight >= element.scrollHeight - 2;
      const row = Array.from(element.children).find((child) => (child as HTMLElement).offsetTop > element.scrollTop + 2);
      element.scrollTo({ top: atEnd ? 0 : (row as HTMLElement | undefined)?.offsetTop ?? 0, behavior: atEnd ? "instant" : "smooth" });
    }, 800);
    return () => window.clearInterval(timer);
  }, [paused, visible, hovered]);

  return (
    <section id="deal-board" className="deal-board mt-10 scroll-mt-36" aria-labelledby="board-title">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <div>
          <h2 id="board-title" className="text-3xl font-black sm:text-5xl">לוח הדילים של וואשופ</h2>
          <p className="mt-2 text-sm text-slate-300">{deals.length} דילים · מחיר ל־2 מארזים · הוסיפו מארזים בעמוד הדיל וקבלו עד 50% הנחה · משלוח חינם · כולל מע״מ</p>
        </div>
        <button className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-bold text-slate-900" onClick={() => setPaused(!paused)}>
          {paused ? <Play size={18} /> : <Pause size={18} />}
          {paused ? "הפעלת הלוח" : "עצירת הלוח"}
        </button>
      </div>
      <div className="board-head" aria-hidden="true">
        <span>מוצר</span><span>כמות בדיל</span><span>לפני הנחה</span><span>הנחה</span><span>מחיר סופי כולל מע״מ</span><span>הזמנה</span>
      </div>
      <div className="board-rows relative" ref={list} onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.scrollHeight - el.scrollTop - el.clientHeight < el.clientHeight && shown < deals.length) {
            setShown(Math.min(deals.length, shown + 24));
          }
        }}
        onFocus={() => setPaused(true)} onTouchStart={() => setPaused(true)} onWheel={() => setPaused(true)}>
        {deals.slice(0, shown).map((deal) => {
          const offer = getOffer(deal);
          return (
            <Link key={deal.id} prefetch={false} href={`/deals/${deal.id}`} className="board-row">
              <span className="board-name">{deal.name}<small className="block text-sm font-normal text-slate-300">{dealStory(deal).headline}</small></span>
              <span>{offer.quantity}</span>
              <DealPrice deal={deal} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
