"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Baby, BatteryFull, ChevronLeft, ChevronRight, Coffee, HeartPulse, Package, Pause, Play, Search, Sparkles, type LucideIcon } from "lucide-react";
import { deals, getOffer, type Deal } from "@/lib/deals";
import { FacebookLink } from "@/components/FacebookLink";
import { PaymentMarks } from "@/components/PaymentMarks";
import { DealPrice } from "@/components/DealPrice";
import { DealBoard } from "@/components/DealBoard";
import { dealStory } from "@/lib/dealImages";

const icons: Record<string, LucideIcon> = {
  תינוקות: Baby,
  "אטמים וסוללות": BatteryFull,
  "מזון ושתייה": Coffee,
  בריאות: HeartPulse,
  "טיפוח ורחצה": Sparkles,
};

function DealCard({ deal }: { deal: Deal }) {
  const offer = getOffer(deal);
  const story = dealStory(deal);
  const Icon = icons[deal.category] ?? Package;
  return (
    <Link prefetch={false} href={`/deals/${deal.id}`} className="deal-card group flex h-full flex-col rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm transition hover:border-emerald-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-emerald-800">
      <div className="flex items-center justify-between gap-2">
        <span className="deal-category flex items-center gap-2 text-sm font-bold text-emerald-800">
          <span className="deal-icon"><Icon className="size-5" aria-hidden="true" /></span>{deal.category}
        </span>
        <span className="promo-sticker discount">10% הנחה</span>
      </div>
      <p className="deal-caption mt-3 text-sm font-bold text-violet-800">{story.headline}</p>
      <h3 className="mt-1 text-lg font-black leading-7 text-zinc-950 [overflow-wrap:anywhere]">{deal.name}</h3>
      {story.src ? (
        <figure className="mt-3">
          <Image src={story.src} alt={story.alt} width={320} height={220} sizes="(max-width: 560px) 75vw, 300px" className="h-28 w-full rounded-xl object-contain" />
          <figcaption className="mt-1 text-center text-xs text-zinc-500">{deal.id === "96409" ? "© Raimond Spekking · CC BY-SA 4.0" : "תמונה להמחשה"}</figcaption>
        </figure>
      ) : (
        <div className="my-3 grid h-28 place-items-center rounded-xl bg-slate-50 text-violet-800">
          <Icon className="size-10" aria-hidden="true" />
          <span className="text-sm font-bold">{deal.category}</span>
        </div>
      )}
      <p className="deal-quantity mb-5 mt-2 font-bold text-zinc-700">{deal.count ? `2 מארזים · ${offer.quantity}` : offer.quantity}</p>
      <DealPrice deal={deal} />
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
    const step = element.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap);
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
    }, 1050);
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
          <div className="flex items-center gap-3">
            <Image src="/brand/washop-home-mascot-v2.webp" alt="" width={96} height={72} className="hidden sm:block" />
            <div>
              <Heading id="deals-heading" className="text-3xl font-black text-emerald-950 sm:text-4xl">הדילים של וואשופ בישראל</Heading>
              <p className="mt-2 text-lg font-bold text-zinc-800">שני מארזים, 10% הנחה ומשלוח חינם. בבית או בעבודה, אנחנו מגיעים אליכם!</p>
              <p className="mt-1 text-base font-bold text-emerald-800">כל המחירים כוללים מע״מ. בוחרים, מעבירים ושולחים אישור בוואטסאפ.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PaymentMarks />
            {full && <FacebookLink />}
          </div>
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
        {!query.trim() && !category ? <DealCarousel /> : <>
        <p className="my-4 text-sm text-zinc-700" aria-live="polite">{matches.length ? `מציגים ${Math.min(limit, matches.length)} מתוך ${matches.length} דילים` : "אין תוצאות. נסו מילה אחרת או בחרו את כל הקטגוריות."}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.slice(0, limit).map((deal) => <DealCard key={deal.id} deal={deal} />)}
        </div>
        {matches.length > limit && (
          <button type="button" className="mx-auto mt-6 block rounded-full bg-emerald-900 px-8 py-3 font-bold text-white" onClick={() => setLimit(limit + 24)}>הצגת דילים נוספים</button>
        )}
        </>}
        {full && !query.trim() && !category && <Link href="#deal-categories" className="mx-auto mt-5 block w-fit font-bold text-emerald-900 underline underline-offset-4">לכל המארזים לפי קטגוריה</Link>}
        {!full && <Link href="/deals" className="mx-auto mt-5 block w-fit font-bold text-emerald-900 underline underline-offset-4">לכל הדילים לפי קטגוריה</Link>}
        {!query.trim() && !category && <DealBoard />}
      </div>
    </section>
  );
}
