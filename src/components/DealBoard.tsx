"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { deals, getOffer, money } from "@/lib/deals";

export function DealBoard() {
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
    }, 1600);
    return () => window.clearInterval(timer);
  }, [paused, visible, hovered]);

  return (
    <section className="deal-board mt-10" aria-labelledby="board-title">
      <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-6 sm:px-8">
        <div>
          <h2 id="board-title" className="text-2xl font-black sm:text-4xl">לוח הדילים של וואשופ</h2>
          <p className="mt-2 text-sm text-slate-300">{deals.length} דילים · שני מארזים · משלוח חינם · מחירים נבדקו ב־31.12.2026</p>
        </div>
        <button className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 font-bold text-slate-900" onClick={() => setPaused(!paused)}>
          {paused ? <Play size={18} /> : <Pause size={18} />}
          {paused ? "הפעלת הלוח" : "עצירת הלוח"}
        </button>
      </div>
      <div className="board-head" aria-hidden="true">
        <span>מוצר</span><span>כמות בדיל</span><span>לפני הנחה</span><span>הנחה</span><span>מחיר סופי</span><span>הזמנה</span>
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
              <span className="board-name">{deal.name}</span>
              <span>{offer.quantity}</span>
              <del dir="ltr">{money(offer.regular)}</del>
              <span className="board-discount">10% הנחה</span>
              <strong dir="ltr">{money(offer.total)}</strong>
              <span className="board-status">{deal.available ? "לפרטי הדיל ←" : "בירור זמינות ←"}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
