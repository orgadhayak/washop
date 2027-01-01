"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp, Pause, Play, RadioTower } from "lucide-react";
import { dealStory } from "@/lib/dealImages";
import { DealPrice } from "@/components/DealPrice";
import type { Deal } from "@/lib/deals";

export function DealBoard({ deals }: { deals: Deal[] }) {
  const list = useRef<HTMLDivElement>(null);
  const touchStart = useRef(0);
  const [position, setPosition] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [focused, setFocused] = useState(false);
  const [windowSize, setWindowSize] = useState(6);
  const count = deals.length;

  useEffect(() => {
    const element = list.current;
    if (!element) return;
    setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const narrow = window.matchMedia("(max-width: 950px)");
    const resize = () => setWindowSize(narrow.matches ? 4 : 6);
    resize();
    narrow.addEventListener("change", resize);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => {
      observer.disconnect();
      narrow.removeEventListener("change", resize);
    };
  }, []);

  // Keep one extra row ready and recycle the first row after each step.
  useLayoutEffect(() => {
    const element = list.current;
    if (!element || !visible || paused || browsing || focused || count <= 1) return;
    let animation: Animation | undefined;
    const timer = window.setTimeout(() => {
      const first = element.firstElementChild;
      if (!first) return;
      const height = first.getBoundingClientRect().height;
      animation = element.animate(
        [{ transform: "translateY(0)" }, { transform: `translateY(-${height}px)` }],
        { duration: 420, easing: "ease-in-out", fill: "forwards" },
      );
      animation.onfinish = () => setPosition((current) => (current + 1) % count);
    }, 550);
    return () => {
      window.clearTimeout(timer);
      animation?.cancel();
    };
  }, [position, visible, paused, browsing, focused, count, windowSize]);

  useEffect(() => {
    if (!browsing) return;
    const timer = window.setTimeout(() => setBrowsing(false), 3500);
    return () => window.clearTimeout(timer);
  }, [browsing, position]);

  function move(direction: number) {
    setBrowsing(true);
    setPosition((current) => (current + direction + count) % count);
  }

  return (
    <section data-running={visible && !paused && !browsing && !focused && count > 1} id="deal-board" className="deal-board mt-10 scroll-mt-36" aria-labelledby="board-title">
      <div className="board-top">
        <div>
          <h2 id="board-title" className="text-2xl font-black"><RadioTower aria-hidden="true" size={26} /> לוח הדילים של וואשופ</h2>
          <p className="mt-1 text-sm">{count.toLocaleString("he-IL")} דילים · כולל מע״מ · משלוח חינם</p>
        </div>
        <div className="board-tools">
          <span className="board-counter" dir="ltr">{position + 1} / {count}</span>
          <button type="button" aria-label="דיל קודם בלוח" onClick={() => move(-1)}><ChevronUp size={18} /></button>
          <button type="button" aria-label="דיל הבא בלוח" onClick={() => move(1)}><ChevronDown size={18} /></button>
          <button type="button" className="board-toggle" onClick={() => { setBrowsing(false); setPaused(!paused); }}>
            {paused ? <Play size={17} /> : <Pause size={17} />}
            {paused ? "הפעלת הלוח" : "עצירת הלוח"}
          </button>
        </div>
      </div>
      <div className="board-head" aria-hidden="true">
        <span>מוצר</span><span>כמות בדיל</span><span>לפני הנחה</span><span>הנחה וחיסכון</span><span>מחיר סופי כולל מע״מ</span><span>הזמנה</span>
      </div>
      <div className="board-window" onFocus={(event) => setFocused(event.target.matches(":focus-visible"))}
        onBlur={() => setFocused(false)}
        onPointerDown={() => setBrowsing(true)}
        onTouchStart={(event) => { touchStart.current = event.touches[0].clientY; setBrowsing(true); }}
        onTouchEnd={(event) => {
          const delta = touchStart.current - event.changedTouches[0].clientY;
          if (Math.abs(delta) > 30) move(Math.sign(delta));
        }}>
        <div className="board-rows" ref={list}>
          {Array.from({ length: Math.min(count, windowSize) }, (_, index) => {
            const deal = deals[(position + index) % count];
            const story = dealStory(deal);
            return (
              <Link key={deal.id} prefetch={false} href={`/deals/${deal.id}`} className="board-row" tabIndex={index === windowSize - 1 ? -1 : 0}>
                <span className="board-product">
                  {story.src && <Image src={story.src} alt="" width={52} height={52} sizes="52px" />}
                  <span className="board-name" title={deal.name}>{deal.name}</span>
                </span>
                <DealPrice deal={deal} />
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
