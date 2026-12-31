"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Baby, BatteryFull, ChevronLeft, ChevronRight, Coffee, HeartPulse, Package, Pause, Play, Search, Sparkles, type LucideIcon } from "lucide-react";
import { averageMoney, currentOffer, deals, increasedDiscount, maxPacks, money, orderUnit, type Deal } from "@/lib/deals";
import { FacebookLink } from "@/components/FacebookLink";
import { PaymentMarks } from "@/components/PaymentMarks";
import { useDealQuote } from "@/components/DealPrice";
import { PackPicker } from "@/components/PackPicker";
import { DealCategoryLinks } from "@/components/DealCategoryLinks";
import { dealCategories, findDealCategory } from "@/lib/dealCategories";
import { DealBoard } from "@/components/DealBoard";
import { dealStory } from "@/lib/dealImages";

const icons: Record<string, LucideIcon> = {
  תינוקות: Baby,
  "אטמים וסוללות": BatteryFull,
  "מזון ושתייה": Coffee,
  בריאות: HeartPulse,
  "טיפוח ורחצה": Sparkles,
};

function mixDeals() {
  const pool = deals.map((deal) => ({ deal, image: dealStory(deal).src }));
  for (let i = pool.length - 1; i > 0; i--) {
    const swap = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[swap]] = [pool[swap], pool[i]];
  }
  const result: Deal[] = [];
  const recentImages: (string | null)[] = [];
  const recentCategories: string[] = [];
  const counts = new Map<string | null, number>();
  for (const { image } of pool) counts.set(image, (counts.get(image) ?? 0) + 1);
  while (pool.length) {
    // Keep large groups spread across the whole list, including its last few cards.
    let best = 0;
    let bestScore = -Infinity;
    for (let index = 0; index < Math.min(pool.length, 36); index++) {
      const { deal, image } = pool[index];
      const categoryIndex = recentCategories.indexOf(deal.category);
      const imageIndex = recentImages.indexOf(image);
      let score = Math.random();
      if ((counts.get(image) ?? 0) > pool.length / 4) score += 0.7;
      if (categoryIndex >= 0) score -= 0.35 / (categoryIndex + 1);
      if (imageIndex >= 0) score -= 1.8 / (imageIndex + 1);
      if (score > bestScore) {
        best = index;
        bestScore = score;
      }
    }
    const [next] = pool.splice(best, 1);
    counts.set(next.image, (counts.get(next.image) ?? 1) - 1);
    result.push(next.deal);
    recentCategories.unshift(next.deal.category);
    recentImages.unshift(next.image);
    recentCategories.splice(3);
    recentImages.splice(5);
  }
  return result;
}

function DealCard({ deal }: { deal: Deal }) {
  const [selected, setPacks] = useState<number>();
  const { quote, marker } = useDealQuote(deal);
  const { offer, minimum } = currentOffer(deal, quote?.packAgorot, selected);
  const { packs } = offer;
  const limit = quote?.available ? quote.stock : minimum;
  const unavailable = quote !== undefined && (!quote?.available || packs > limit);
  const url = `/deals/${deal.id}${packs > minimum ? `?packs=${packs}` : ""}`;
  const story = dealStory(deal);
  const Icon = icons[deal.category] ?? Package;
  return (
    <article className="deal-card group relative flex h-full flex-col rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm transition hover:border-emerald-500 hover:shadow-md focus-visible:outline-2 focus-visible:outline-emerald-800">
      <div className="flex items-center justify-between gap-2">
        <span className="deal-category flex items-center gap-2 text-sm font-bold text-emerald-800">
          <span className="deal-icon"><Icon className="size-5" aria-hidden="true" /></span>{deal.category}
        </span>
        <span className={offer.discount === increasedDiscount ? "promo-sticker mango" : "promo-sticker discount"}>{offer.discount}% הנחה</span>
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
      <div className="mt-auto pt-2" aria-live="polite" aria-atomic="true">
        <PackPicker deal={deal} minimum={minimum} packs={packs} limit={limit} onChange={setPacks} compact />
        {quote?.available && limit < maxPacks && <p className="text-xs font-bold text-slate-600">עד {limit} {orderUnit(deal)} במלאי</p>}
        {deal.count > 1 && <p className="deal-quantity mt-1 font-bold text-zinc-700">{offer.details}</p>}
        <p className="mt-1 text-sm font-bold text-violet-800">
          {deal.count === 1 ? "ליחידה" : "למארז"} <bdi>{averageMoney(offer.total, packs)}</bdi>
        </p>
        <p className="text-sm font-bold text-emerald-800">
          חוסכים <bdi>{averageMoney(offer.saving, packs)}</bdi> {deal.count === 1 ? "ליחידה" : "למארז"}
        </p>
        {deal.count > 1 && <p className="text-xs font-bold text-emerald-800">חיסכון ליחידה במארז <bdi>{averageMoney(offer.saving, offer.itemCount)}</bdi></p>}
        <span ref={marker} className="mt-2 block text-xs font-bold text-slate-600">{quote ? "מחיר סופי" : "מחיר אחרון"} כולל מע״מ{quote === null && " · לבדיקה"}</span>
        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <strong className="text-3xl font-black text-emerald-800" dir="ltr">{money(offer.total)}</strong>
          <del className="text-sm text-zinc-500" dir="ltr">{money(offer.regular)}</del>
        </div>
        <span className="deal-saving mt-2 block text-sm font-bold text-emerald-800">
          <span className="shipping rounded-md px-1.5 py-0.5">משלוח חינם</span>{" "}
          <span>חיסכון כולל <bdi dir="ltr">{money(offer.saving)}</bdi></span>
        </span>
      </div>
      <Link prefetch={false} href={url} className="deal-action mt-4 rounded-xl px-3 py-3 text-center font-bold text-white after:absolute after:inset-0 after:rounded-2xl">
        {unavailable ? "בירור זמינות" : "פרטי הדיל ומלאי"}
      </Link>
    </article>
  );
}

function DealCarousel({ deals, featured = false, second = false }: { deals: Deal[]; featured?: boolean; second?: boolean }) {
  const [shown, setShown] = useState(Math.min(featured ? 6 : 18, deals.length));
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

  const move = useCallback((direction: number, loaded: number) => {
    const element = rail.current;
    if (!element || !element.firstElementChild) return;
    const step = element.firstElementChild.getBoundingClientRect().width + parseFloat(getComputedStyle(element).columnGap);
    const end = element.scrollWidth - element.clientWidth;
    const current = -element.scrollLeft;
    if (direction > 0 && current >= end - step * 3 && loaded < deals.length) {
      setShown(Math.min(deals.length, loaded + (featured ? 6 : 24)));
    }
    const next = direction > 0 && current >= end - 2 && loaded === deals.length ? 0 :
      direction < 0 && current <= 2 ? end : current + step * direction;
    element.scrollTo({ left: -next, behavior: Math.abs(next - current) > step * 2 ? "instant" : "smooth" });
  }, [deals.length, featured]);

  useEffect(() => {
    if (paused || hovered || !visible) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) move(1, shown);
    }, second ? 1400 : featured ? 1800 : 1050);
    return () => window.clearInterval(timer);
  }, [paused, hovered, visible, shown, move, second, featured]);

  return (
    <div className="mt-5" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-700">{second ? "עוד דילים בשבילכם" : featured ? "החליקו לעוד מבצעים" : "החליקו או גררו לצדדים"}</p>
        <div className="flex items-center gap-2">
          <button className="rail-button" aria-label="דיל קודם" onClick={() => { setPaused(true); move(-1, shown); }}><ChevronRight /></button>
          <button className="rail-button" aria-label={paused ? "הפעלת תנועה" : "עצירת תנועה"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
          <button className="rail-button" aria-label="דיל הבא" onClick={() => { setPaused(true); move(1, shown); }}><ChevronLeft /></button>
        </div>
      </div>
      <div ref={rail} className="deal-rail" aria-label={second ? "עוד דילים מתחלפים" : "דילים מתחלפים"} role="region"
        onScroll={(event) => {
          const el = event.currentTarget;
          if (el.scrollWidth - el.clientWidth + el.scrollLeft < el.clientWidth && shown < deals.length) {
            setShown(Math.min(deals.length, shown + (featured ? 6 : 24)));
          }
        }}
        onFocus={() => setPaused(true)}
        onTouchStart={() => setPaused(true)}
        onDragStart={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          moved.current = false;
          if (event.target instanceof Element && event.target.closest("button")) {
            setPaused(true);
            return;
          }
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

function useMixedDeals() {
  const [order, setOrder] = useState(deals);
  useEffect(() => {
    const shuffle = () => setOrder(mixDeals());
    const frame = requestAnimationFrame(shuffle);
    const restore = (event: PageTransitionEvent) => {
      if (event.persisted) shuffle();
    };
    window.addEventListener("pageshow", restore);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  return order;
}

export function DealRecommendations({ id, category }: { id: string; category: string }) {
  const order = useMixedDeals();
  const picks = order.filter((item) => item.id !== id);
  return (
    <section className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-8">
      <h2 className="text-2xl font-black">שישה דילים שכדאי להכיר</h2>
      <DealCarousel deals={picks} featured />
      <DealCategoryLinks order={order} current={category} />
    </section>
  );
}

export function DealCatalog({ full = false, categoryName }: { full?: boolean; categoryName?: string }) {
  const active = categoryName ? findDealCategory(categoryName) : undefined;
  const Heading = full ? "h1" : "h2";
  const order = useMixedDeals();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(categoryName ?? "");
  const [limit, setLimit] = useState(full ? 24 : 6);
  const categories = dealCategories.map((item) => item.name);
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = order.filter((deal) => {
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
              <Heading id="deals-heading" className="text-3xl font-black text-emerald-950 sm:text-4xl">{active ? `דילים על ${active.name}` : "הדילים של וואשופ בישראל"}</Heading>
              <p className="mt-2 text-lg font-bold text-zinc-800">{active ? active.headline : "קונים בכמות חכמה וחוסכים על כל יחידה."}</p>
              {!active && <Link href="/deals#all-categories" className="mt-2 inline-flex rounded-full bg-[var(--mango)] px-4 py-2 font-black text-foreground">{deals.length.toLocaleString("he-IL")} דילים ב־{categories.length} קטגוריות</Link>}
              {active && <p className="mt-1 text-base text-zinc-700">{active.intro}</p>}
              <p className="mt-1 text-base font-bold text-emerald-800">10% הנחה בכל דיל. בדילים עם בחירת כמות, מוסיפים יחידה או מארז ומקבלים 15% על כל ההזמנה. המחיר הסופי כולל מע״מ ומשלוח חינם.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PaymentMarks />
            {full && <FacebookLink />}
          </div>
        </div>
        <div className={active ? "mt-6" : "mt-6 grid gap-3 sm:grid-cols-[1fr_16rem]"}>
          <label className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-white px-4">
            <Search className="size-5 text-emerald-800" aria-hidden="true" />
            <input type="search" aria-label="חיפוש בדילים" placeholder="חיפוש מוצר, מותג או מק״ט" className="min-h-12 w-full bg-transparent" value={query} onChange={(event) => { setQuery(event.target.value); setLimit(24); }} />
          </label>
          {!active && <select aria-label="קטגוריית דילים" value={category} onChange={(event) => { setCategory(event.target.value); setLimit(24); }} className="min-h-12 rounded-xl border border-emerald-200 bg-white px-4">
            <option value="">כל הקטגוריות</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>}
        </div>
        {!query.trim() && !category ? <>
          <DealCarousel deals={full ? order : order.filter((_, index) => index % 2 === 0)} />
          {!full && <DealCarousel deals={order.filter((_, index) => index % 2 === 1)} second />}
        </> : <>
        <p className="my-4 text-sm text-zinc-700" aria-live="polite">{matches.length ? `מציגים ${Math.min(limit, matches.length)} מתוך ${matches.length} דילים` : "אין תוצאות. נסו מילה אחרת או בחרו את כל הקטגוריות."}</p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {matches.slice(0, limit).map((deal) => <DealCard key={deal.id} deal={deal} />)}
        </div>
        {matches.length > limit && (
          <button type="button" className="mx-auto mt-6 block rounded-full bg-emerald-900 px-8 py-3 font-bold text-white" onClick={() => setLimit(limit + 24)}>הצגת דילים נוספים</button>
        )}
        </>}
        {category && !active && <Link href={findDealCategory(category)!.url} className="mx-auto mt-5 block w-fit font-bold text-emerald-900 underline underline-offset-4">לכל הדילים בקטגוריית {category}</Link>}
        <DealCategoryLinks order={order} current={category || undefined} />
        {!full && <Link href="/deals" className="mx-auto mt-5 block w-fit font-bold text-emerald-900 underline underline-offset-4">לכל הדילים לפי קטגוריה</Link>}
        {!query.trim() && (!category || active) && <DealBoard deals={active ? matches : order} />}
      </div>
    </section>
  );
}
