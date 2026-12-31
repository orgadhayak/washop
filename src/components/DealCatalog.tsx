"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Baby, BatteryFull, ChevronLeft, ChevronRight, Coffee, HeartPulse, Package, Pause, Play, Search, Sparkles, Truck, type LucideIcon } from "lucide-react";
import { deals, getOffer, money, type Deal } from "@/lib/deals";
import { DealBoard } from "@/components/DealBoard";
import { dealImages } from "@/lib/dealImages";

const icons: Record<string, LucideIcon> = {
  תינוקות: Baby,
  "אטמים וסוללות": BatteryFull,
  "מזון ושתייה": Coffee,
  בריאות: HeartPulse,
  "טיפוח ורחצה": Sparkles,
};

export function PaymentMarks() {
  return (
    <span className="inline-flex items-center gap-3" dir="ltr">
      <Image src="/brand/bit.jpg" alt="bit" width={38} height={38} className="rounded-xl" />
      <Image src="/brand/paybox.webp" alt="PayBox" width={108} height={30} />
    </span>
  );
}

function DealCard({ deal }: { deal: Deal }) {
  const offer = getOffer(deal);
  const Icon = icons[deal.category] ?? Package;
  return (
    <Link prefetch={false} href={`/deals/${deal.id}`} className="deal-card group flex h-full flex-col rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm transition hover:border-emerald-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-emerald-800">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm font-bold text-emerald-800">
          <span className="deal-icon"><Icon className="size-5" aria-hidden="true" /></span>{deal.category}
        </span>
        <span className="promo-sticker rounded-full bg-amber-100 px-3 py-1 text-sm font-black text-amber-950">10% הנחה</span>
      </div>
      <h3 className="mt-4 text-lg font-black leading-7 text-zinc-950 [overflow-wrap:anywhere]">{deal.name}</h3>
      {dealImages[deal.id] && (
        <figure className="mt-3">
          <Image src={dealImages[deal.id].src} alt={dealImages[deal.id].alt} width={320} height={220} className="h-36 w-full rounded-xl object-contain" />
          <figcaption className="mt-1 text-center text-xs text-zinc-500">{deal.id === "96409" ? "© Raimond Spekking · CC BY-SA 4.0" : "תמונה להמחשה"}</figcaption>
        </figure>
      )}
      <p className="mb-5 mt-2 font-bold text-zinc-700">{deal.count ? `2 מארזים · ${offer.quantity} בסך הכול` : offer.quantity}</p>
      <div className="mt-auto flex flex-wrap items-baseline gap-3">
        <strong className="text-3xl font-black text-emerald-800" dir="ltr">{money(offer.total)}</strong>
        <del className="text-sm text-zinc-500" dir="ltr">{money(offer.regular)}</del>
      </div>
      <p className="mt-2 flex items-center gap-2 text-sm font-bold text-emerald-800">
        <Truck className="size-5" aria-hidden="true" /> משלוח חינם · חיסכון <bdi dir="ltr">{money(offer.regular - offer.total)}</bdi>
      </p>
      <span className="deal-action mt-4 rounded-xl bg-emerald-900 px-3 py-3 text-center font-bold text-white group-hover:bg-emerald-700">
        {deal.available ? "פרטי הדיל ותשלום" : "בירור זמינות בוואטסאפ"}
      </span>
    </Link>
  );
}

function DealCarousel() {
  const [shown, setShown] = useState(18);
  const rail = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; left: number } | null>(null);
  const moved = useRef(false);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = rail.current;
    if (!element) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPaused(media.matches);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  function move(direction: number, loaded: number) {
    const element = rail.current;
    if (!element || !element.firstElementChild) return;
    const step = element.firstElementChild.getBoundingClientRect().width + 16;
    const end = element.scrollWidth - element.clientWidth;
    const current = -element.scrollLeft;
    if (direction > 0 && current >= end - step * 3 && loaded < deals.length) {
      setShown(Math.min(deals.length, loaded + 24));
    }
    const next = direction > 0 && current >= end - 2 && loaded === deals.length ? 0 :
      direction < 0 && current <= 2 ? end : current + step * direction;
    element.scrollTo({ left: -next, behavior: Math.abs(next - current) > step * 2 ? "instant" : "smooth" });
  }

  useEffect(() => {
    if (paused || hovered || !visible) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) move(1, shown);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [paused, hovered, visible, shown]);

  return (
    <div className="mt-5" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-700">{deals.length} דילים · החליקו או גררו לצדדים</p>
        <div className="flex items-center gap-2">
          <button className="rail-button" aria-label="דיל קודם" onClick={() => { setPaused(true); move(-1, shown); }}><ChevronRight /></button>
          <button className="rail-button" aria-label={paused ? "הפעלת תנועה" : "עצירת תנועה"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
          <button className="rail-button" aria-label="דיל הבא" onClick={() => { setPaused(true); move(1, shown); }}><ChevronLeft /></button>
        </div>
      </div>
      <div ref={rail} className="deal-rail" aria-label="דילים מתחלפים" role="region"
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.scrollWidth - el.clientWidth + el.scrollLeft < el.clientWidth && shown < deals.length) {
            setShown(Math.min(deals.length, shown + 24));
          }
        }}
        onFocus={() => setPaused(true)}
        onTouchStart={() => setPaused(true)}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          moved.current = false;
          if (event.pointerType === "mouse" && event.button === 0) {
            drag.current = { x: event.clientX, left: event.currentTarget.scrollLeft };
          }
        }}
        onPointerMove={(event) => {
          if (!drag.current || !event.buttons) return;
          const delta = event.clientX - drag.current.x;
          if (!moved.current && Math.abs(delta) < 6) return;
          moved.current = true;
          setPaused(true);
          event.currentTarget.setPointerCapture(event.pointerId);
          event.currentTarget.scrollLeft = drag.current.left - delta;
        }}
        onPointerUp={() => { drag.current = null; }}
        onPointerCancel={() => { drag.current = null; }}
        onClickCapture={(event) => {
          if (moved.current && event.detail) {
            event.preventDefault();
            moved.current = false;
          }
        }}
      >
        {deals.slice(0, shown).map((deal) => <div key={deal.id} className="deal-slide"><DealCard deal={deal} /></div>)}
      </div>
    </div>
  );
}

export function DealCatalog({ full = false }: { full?: boolean }) {
  const Heading = full ? "h1" : "h2";
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState(full ? 24 : 6);
  const categories = Array.from(new Set(deals.map((deal) => deal.category)));
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = deals.filter((deal) => {
    const text = `${deal.name} ${deal.unit} ${deal.id} ${deal.category}`.toLowerCase();
    return (!category || deal.category === category) && words.every((word) => text.includes(word));
  });
  return (
    <section id="deals" aria-labelledby="deals-heading" className="deal-shelf scroll-mt-36 py-10 sm:py-14">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="deal-intro flex flex-wrap items-center justify-between gap-4">
          <div>
            <Heading id="deals-heading" className="text-3xl font-black text-emerald-950 sm:text-4xl">הדילים של וואשופ</Heading>
            <p className="mt-2 text-lg font-bold text-zinc-800">שני מארזים, 10% הנחה ומשלוח חינם. בבית או בעבודה, אנחנו מגיעים אליכם!</p>
            <p className="mt-1 text-base font-bold text-emerald-800">בלי להזין אשראי באתר. בוחרים, מעבירים ושולחים אישור בוואטסאפ.</p>
          </div>
          <PaymentMarks />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_16rem]">
          <label className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4">
            <Search className="size-5 text-emerald-800" aria-hidden="true" />
            <input type="search" aria-label="חיפוש בדילים" placeholder="חיפוש מוצר, מותג או מק״ט" className="min-h-12 w-full bg-transparent" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(24); }} />
          </label>
          <select aria-label="קטגוריית דילים" value={category} onChange={(event) => { setCategory(event.target.value); setLimit(24); }} className="min-h-12 rounded-xl border border-emerald-200 bg-white px-4">
            <option value="">כל הקטגוריות</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        {!full && !query.trim() && !category ? <DealCarousel /> : <>
        <p className="my-4 text-sm text-zinc-700" aria-live="polite">{matches.length ? `מציגים ${Math.min(limit, matches.length)} מתוך ${matches.length} דילים` : "אין תוצאות. נסו מילה אחרת או בחרו את כל הקטגוריות."}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.slice(0, limit).map((deal) => <DealCard key={deal.id} deal={deal} />)}
        </div>
        {matches.length > limit && (
          <button type="button" className="mx-auto mt-6 block rounded-full bg-emerald-900 px-8 py-3 font-bold text-white" onClick={() => setLimit(limit + 24)}>הצגת דילים נוספים</button>
        )}
        </>}
        {!full && <Link href="/deals" className="mx-auto mt-5 block w-fit font-bold text-emerald-900 underline underline-offset-4">לכל הדילים לפי קטגוריה</Link>}
        {!full && !query.trim() && !category && <DealBoard />}
      </div>
    </section>
  );
}
