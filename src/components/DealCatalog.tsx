"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Mascot } from "@/components/Mascot";
import { Baby, BatteryFull, ChevronLeft, ChevronRight, Coffee, HeartPulse, LayoutGrid, List, GalleryHorizontal, ArrowLeft, Package, Pause, Play, Search, Sparkles, type LucideIcon } from "lucide-react";
import { averageMoney, currentOffer, dealPath, deals, increasedDiscount, maxPacks, money, orderUnit, type Deal } from "@/lib/deals";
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

type Selection = {
  quantities: Record<string, number>;
  select: (id: string, packs: number) => void;
};

function DealCard({ deal, quantities, select }: Selection & { deal: Deal }) {
  const selected = quantities[deal.id];
  const { quote, marker } = useDealQuote(deal);
  const { offer, minimum } = currentOffer(deal, quote?.packAgorot, selected);
  const { packs } = offer;
  const limit = quote?.available ? quote.stock : minimum;
  const unavailable = quote !== undefined && (!quote?.available || packs > limit);
  const canIncrease = minimum < maxPacks && (!quote || limit > minimum);
  const url = dealPath(deal, packs > minimum ? packs : undefined);
  const story = dealStory(deal);
  const Icon = icons[deal.category] ?? Package;
  const item = deal.count === 1 ? "ליחידה" : "למארז";
  return (
    <article className="deal-card">
      <div className="deal-meta">
        <span className="deal-category">{deal.category}</span>
        <span className={offer.discount === increasedDiscount ? "deal-badge extra" : "deal-badge"}>{offer.discount}% הנחה</span>
      </div>
      <div className="deal-name">
        <h3 title={deal.name}>{deal.name}</h3>
        <p className="deal-caption">{story.headline}</p>
      </div>
      <figure className="deal-photo">
        {story.src ? (
          <>
            <Image src={story.src} alt={story.alt} width={160} height={120} sizes="120px" className="object-contain" />
            <figcaption>{deal.id === "96409" ? "© Raimond Spekking · CC BY-SA 4.0" : story.caption}</figcaption>
          </>
        ) : <Icon className="size-9 text-violet-800" aria-hidden="true" />}
      </figure>
      <div className="deal-controls">
        <PackPicker deal={deal} minimum={minimum} packs={packs} limit={limit} onChange={(next) => select(deal.id, next)} compact />
        {canIncrease && !unavailable && (
          <div className="deal-upgrade" aria-live="polite">
            {packs === minimum ? (
              <button type="button" disabled={!quote?.available} onClick={() => select(deal.id, minimum + 1)}>
                {deal.count === 1 ? "עוד יחידה אחת? " : "עוד מארז אחד? "}
                <strong>{increasedDiscount}% הנחה על הכול</strong>
              </button>
            ) : <strong>קיבלתם {increasedDiscount}% הנחה על הכול</strong>}
          </div>
        )}
      </div>
      <div className="deal-details" aria-live="polite" aria-atomic="true">
        {deal.count > 1 && <p className="deal-quantity">{offer.details}</p>}
        {quote?.available && limit < maxPacks && <p className="deal-stock">עד {limit} {orderUnit(deal)} במלאי</p>}
        <p>{item} <bdi>{averageMoney(offer.total, packs)}</bdi> · <span className="whitespace-nowrap">חיסכון <bdi>{averageMoney(offer.saving, packs)}</bdi></span></p>
        {deal.count > 1 && <p>חיסכון ליחידה במארז <bdi>{averageMoney(offer.saving, offer.itemCount)}</bdi></p>}
      </div>
      <div className="deal-total" aria-live="polite" aria-atomic="true">
        <span ref={marker}>{quote ? "מחיר סופי" : "מחיר אחרון"} כולל מע״מ{quote === null && " · לבדיקה"}</span>
        <div className="deal-amount">
          <strong dir="ltr">{money(offer.total)}</strong>
          <del dir="ltr">{money(offer.regular)}</del>
        </div>
        <p>חיסכון כולל <bdi dir="ltr">{money(offer.saving)}</bdi></p>
        <span className="deal-shipping">משלוח חינם</span>
      </div>
      <Link prefetch={false} href={url} className="deal-action" data-inquiry={unavailable} aria-label={`${unavailable ? "בירור זמינות" : "פרטי הדיל ומלאי"} · ${deal.name}`}>
        {unavailable ? "בירור זמינות" : "פרטי הדיל ומלאי"} <ArrowLeft className="size-4" aria-hidden="true" />
      </Link>
    </article>
  );
}

const views = [
  { id: "carousel", label: "גלילה", icon: GalleryHorizontal },
  { id: "grid", label: "כרטיסים", icon: LayoutGrid },
  { id: "list", label: "רשימה", icon: List },
] as const;
type View = typeof views[number]["id"];

function ViewPicker({ view, onChange }: { view: View; onChange: (view: View) => void }) {
  return (
    <div className="deal-views" role="group" aria-label="תצוגת דילים">
      {views.map(({ id, label, icon: Icon }) => (
        <button key={id} type="button" aria-pressed={view === id} onClick={() => onChange(id)}>
          <Icon className="size-4" aria-hidden="true" />{label}
        </button>
      ))}
    </div>
  );
}

function useSelection() {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  return { quantities, select: (id: string, packs: number) => setQuantities((previous) => ({ ...previous, [id]: packs })) };
}

function DealCarousel({ deals, featured = false, second = false, ...selection }: Selection & { deals: Deal[]; featured?: boolean; second?: boolean }) {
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
    <div className="mt-3" onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}>
      {deals.length > 1 && <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-bold text-slate-700">{second ? "עוד דילים בשבילכם" : featured ? "החליקו לעוד מבצעים" : "החליקו או גררו לצדדים"}</p>
        <div className="flex items-center gap-2">
          <button className="rail-button" aria-label="דיל קודם" onClick={() => { setPaused(true); move(-1, shown); }}><ChevronRight /></button>
          <button className="rail-button" aria-label={paused ? "הפעלת תנועה" : "עצירת תנועה"} onClick={() => setPaused(!paused)}>{paused ? <Play /> : <Pause />}</button>
          <button className="rail-button" aria-label="דיל הבא" onClick={() => { setPaused(true); move(1, shown); }}><ChevronLeft /></button>
        </div>
      </div>}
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
        {deals.slice(0, shown).map((deal) => <div key={deal.id} className="deal-slide"><DealCard deal={deal} {...selection} /></div>)}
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
  const [view, setView] = useState<View>("carousel");
  const selection = useSelection();
  return (
    <section className="mx-auto max-w-[1600px] px-4 pb-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-black">עוד דילים בשבילכם</h2>
        <ViewPicker view={view} onChange={setView} />
      </div>
      {view === "carousel" ? <DealCarousel deals={picks} featured {...selection} /> : (
        <div className={`deal-${view} mt-4`}>
          {picks.slice(0, 6).map((deal) => <DealCard key={deal.id} deal={deal} {...selection} />)}
        </div>
      )}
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
  const [limit, setLimit] = useState(24);
  const [view, setView] = useState<View>(categoryName ? "grid" : "carousel");
  const selection = useSelection();
  function updateFilter(value: string, setFilter: (value: string) => void) {
    setFilter(value);
    setLimit(24);
    if (value.trim() && view === "carousel") setView("grid");
  }
  const categories = dealCategories.map((item) => item.name);
  const words = query.trim().toLowerCase().split(/\s+/);
  const matches = order.filter((deal) => {
    const text = `${deal.name} ${deal.unit} ${deal.id} ${deal.category}`.toLowerCase();
    return (!category || deal.category === category) && words.every((word) => text.includes(word));
  });
  return (
    <section id="deals" aria-labelledby="deals-heading" className="deal-shelf scroll-mt-36 py-7 sm:py-9">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="deal-intro flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Mascot pose="hop" src="/brand/washop-home-mascot-v2.webp" alt="" width={96} height={72} className="hidden sm:block" />
            <div>
              <Heading id="deals-heading" className="text-3xl font-black text-emerald-950 sm:text-4xl">{active ? `דילים על ${active.name}` : "הדילים של וואשופ בישראל"}</Heading>
              <p className="mt-1 text-base font-bold text-zinc-800">{active ? active.headline : "קונים בכמות חכמה וחוסכים על כל יחידה."}</p>
              {!active && <Link href="/deals#all-categories" className="mt-2 inline-flex rounded-full bg-[var(--mango)] px-4 py-2 font-black text-foreground">{deals.length.toLocaleString("he-IL")} דילים ב־{categories.length} קטגוריות</Link>}
              {active && <p className="mt-1 text-base text-zinc-700">{active.intro}</p>}
              <p className="mt-1 text-sm font-bold text-violet-800">מתחילים ב־10% הנחה. עוד יחידה אחת או מארז אחד בדיל עם בחירת כמות? מקבלים 15% הנחה על כל ההזמנה. כולל מע״מ ומשלוח חינם.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <PaymentMarks />
            {full && <FacebookLink />}
          </div>
        </div>
        <div className="deal-toolbar">
          <label className="flex min-w-0 items-center gap-3 rounded-xl border border-emerald-200 bg-white px-3">
            <Search className="size-5 text-emerald-800" aria-hidden="true" />
            <input type="search" aria-label="חיפוש בדילים" placeholder="חיפוש מוצר, מותג או מק״ט" className="min-h-11 min-w-0 w-full bg-transparent" value={query} onChange={(event) => updateFilter(event.target.value, setQuery)} />
          </label>
          {!active && <select aria-label="קטגוריית דילים" value={category} onChange={(event) => updateFilter(event.target.value, setCategory)} className="min-h-11 min-w-0 rounded-xl border border-emerald-200 bg-white px-3">
            <option value="">כל הקטגוריות</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>}
          <ViewPicker view={view} onChange={setView} />
        </div>
        {view === "carousel" && matches.length > 0 ? <>
          <DealCarousel key={query + category} deals={full ? matches : matches.filter((_, index) => index % 2 === 0)} {...selection} />
          {!full && matches.length > 1 && <DealCarousel key={query + category + "-second"} deals={matches.filter((_, index) => index % 2 === 1)} second {...selection} />}
        </> : <>
        <p className="my-3 text-sm text-zinc-700" aria-live="polite">{matches.length ? `מציגים ${Math.min(limit, matches.length)} מתוך ${matches.length} דילים` : "אין תוצאות. נסו מילה אחרת או בחרו את כל הקטגוריות."}</p>
        <div className={view === "list" ? "deal-list" : "deal-grid"}>
          {matches.slice(0, limit).map((deal) => <DealCard key={deal.id} deal={deal} {...selection} />)}
        </div>
        {matches.length > limit && (
          <button type="button" className="mx-auto mt-6 block rounded-full bg-emerald-600 px-8 py-3 font-bold text-white" onClick={() => setLimit(limit + 24)}>הצגת דילים נוספים</button>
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
