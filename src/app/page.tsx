import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Globe2,
  Handshake,
  MessageCircle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tags,
  Zap,
} from "lucide-react";
import { CategoryGrid } from "@/components/CategoryGrid";
import { FacebookLink } from "@/components/FacebookLink";
import { DealCatalog } from "@/components/DealCatalog";
import { HeroVisual } from "@/components/HeroVisual";
import { HomeStoresMomentum } from "@/components/HomeStoresMomentum";
import { ResponsiveSearchInput } from "@/components/ResponsiveSearchInput";
import { SectionHeader } from "@/components/SectionHeader";
import { ShopCard } from "@/components/ShopCard";
import { TrackedActionLink } from "@/components/TrackedActionLink";
import { blogPosts } from "@/data/blog";
import { approvedShops, featuredShops } from "@/data/shops";
import { siteConfig } from "@/lib/site";
import { absoluteUrl } from "@/lib/utils";

const description = "גלו חנויות וואטסאפ בישראל ודילים של וואשופ. שלישיות, עשיריות ומארזים בהנחה של עד 15%. המחיר הסופי כולל מע״מ ומשלוח חינם.";

export const metadata: Metadata = {
  title: { absolute: siteConfig.title },
  description,
  alternates: {
    canonical: "/",
    languages: {
      he: "/",
      en: "/global",
      "x-default": "/",
    },
  },
  openGraph: {
    title: siteConfig.title,
    siteName: siteConfig.name,
    images: [{ url: siteConfig.ogImage, alt: siteConfig.title }],
    description,
    url: "/",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    images: [siteConfig.ogImage],
    description,
  },
};

const benefits = [
  { title: "קשר ישיר עם המוכר", icon: MessageCircle },
  { title: "אפשרות למחיר הוגן", icon: Tags },
  { title: "בלי אתר מסובך", icon: Zap },
  { title: "שאלות ותשובות בזמן אמת", icon: Sparkles },
  { title: "קנייה דרך קטלוג מוכר ונוח", icon: ShoppingBag },
];

export default function Home() {
  const faqItems = [
    ["מהו וואשופ?", "וואשופ היא ספרייה של חנויות ועסקים עם קשר ישיר בוואטסאפ. לצד האינדקס, צוות וואשופ מציע דילים על שלישיות, עשיריות ומארזים עם משלוח חינם."],
    ["איך מוצאים חנות בוואשופ?", "מחפשים לפי קטגוריה, עיר, מוצר או שם עסק, פותחים את הכרטיס ובודקים את הקטלוג או פונים ישירות לבית העסק."],
    ["איך מוסיפים עסק או חנות?", "שולחים פרטים דרך עמוד הוספת החנות. צוות וואשופ בודק את העסק ידנית, והגשה אינה מבטיחה אישור או פרסום."],
    ["האם וואשופ מתאימה גם לנותני שירות ולעסקים בלי אתר?", "כן. אפשר לשלוח בקשה גם לעסק שנותן שירות דרך וואטסאפ וגם אם אין עדיין אתר או קטלוג מוכן. מתחילים במייל ליצירת קשר, והצוות בודק אילו פרטים דרושים לפני פרסום."],
    ["האם אפשר ליצור קשר עם העסק דרך וואטסאפ?", "כן. בכרטיסים המאושרים אפשר לפתוח קטלוג או לשלוח הודעה ישירה, ולאשר מול העסק את כל פרטי ההתקשרות."],
    ["איך משלמים על דיל של וואשופ?", "בעמוד הדיל בוחרים bit, PayBox או העברה בנקאית ושולחים הודעה בוואטסאפ. צוות וואשופ שולח בקשת תשלום לפי הבחירה שלכם. אפשר גם להעביר ישירות ב־bit או PayBox ולשלוח אישור בוואטסאפ. בקנייה מחנות באינדקס התשלום והמשלוח מסוכמים ישירות מול החנות."],
    ["האם וואשופ אחראית לשירות שהעסק מספק?", "לא. וואשופ בודקת חנויות לפני פרסום, אך העסק אחראי למוצרים, למחירים, לתנאים ולשירות שהוא מספק."],
  ];
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteConfig.name,
      alternateName: "וואשופ ישראל",
      url: siteConfig.domain,
      inLanguage: "he-IL",
      description,
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${siteConfig.domain}/shops?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: siteConfig.name,
      sameAs: [siteConfig.facebook],
      url: siteConfig.domain,
      email: siteConfig.supportEmail,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        areaServed: "IL",
        availableLanguage: ["he"],
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "חנויות וואטסאפ מומלצות בישראל",
      itemListElement: approvedShops.map((shop, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/shop/${shop.slug}`),
        name: shop.name,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <section className="home-hero-shell overflow-hidden border-b border-emerald-950/10">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-8 px-4 py-8 sm:px-6 sm:py-10 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div>
            <div className="hero-trust-pill inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-black text-zinc-950">
              <ShieldCheck className="size-4" aria-hidden="true" />
              {siteConfig.trustLine}
            </div>
            <h1 className="mt-6 max-w-3xl text-4xl font-black leading-tight text-zinc-950 sm:text-6xl">
              וואשופ ישראל <span className="deal-headline">דילים לפנים!</span>
            </h1>
            <p className="mt-4 max-w-2xl text-balance text-xl font-bold leading-8 text-zinc-800 sm:text-2xl">
              דילים של וואשופ וחנויות וואטסאפ בישראל — מוצאים מה שצריך ופונים ישירות.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 sm:gap-3">
              <span className="promo-sticker hot">עוד אחד? 15% על הכול!</span>
              <span className="promo-sticker discount">10% בכל דיל</span>
              <span className="promo-sticker shipping">משלוח חינם</span>
            </div>
            <p className="mt-5 text-lg font-bold text-zinc-800">
              בוחרים כמות ורואים מראש את ההנחה והמחיר הסופי, כולל מע״מ ומשלוח חינם. מוסיפים עוד יחידה או מארז ומקבלים 15% הנחה על כל הדיל.
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm font-bold text-emerald-800">
              <ShieldCheck className="size-5 shrink-0" aria-hidden="true" />
              משלמים ב־bit, ב־PayBox או בהעברה בנקאית. מקבלים בקשת תשלום דרך וואטסאפ, בלי הרשמה ובלי להזין אשראי בוואשופ.
            </p>
            <div className="hero-actions mt-7 flex flex-wrap gap-3">
              <Link href="#deals" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-950 px-6 font-black text-white hover:bg-emerald-800">
                <Tags className="size-5" aria-hidden="true" /> לדילים של וואשופ
              </Link>
              <FacebookLink />
              <TrackedActionLink
                href="/add-store"
                eventName="seller_cta_click"
                eventProperties={{ destination: "/add-store", source: "homepage_hero", locale: "he" }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-base font-black text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
              >
                <Store className="size-5" aria-hidden="true" />
                הוספת עסק לוואשופ
              </TrackedActionLink>
              <Link
                href="/shops"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-6 text-base font-black text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
              >
                חנויות וואטסאפ בישראל
              </Link>
              <TrackedActionLink
                href="/global"
                eventName="language_or_global_switch"
                eventProperties={{ destination: "global", source: "homepage_hero", locale: "he" }}
                className="global-link inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 font-black"
              >
                <Globe2 aria-hidden="true" className="size-5 text-violet-800" />
                <span dir="ltr" lang="en">Global · English</span>
              </TrackedActionLink>
            </div>
            <p className="mt-5 text-base font-bold text-zinc-700">
              באינדקס של וואשופ תמצאו חנויות וירטואליות ועסקים בישראל עם קשר ישיר בוואטסאפ.
            </p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm font-bold text-zinc-600">
              <BadgeCheck className="size-4 text-emerald-600" aria-hidden="true" />
              כל חנות נבדקת ידנית לפני שהיא מופיעה באתר.
            </p>
            <p className="mt-3 text-sm font-bold text-zinc-600">
              מוכרים דרך וואטסאפ?{" "}
              <Link
                href="/blog/hanut-virtualit-bewhatsapp"
                className="text-emerald-700 underline decoration-emerald-200 underline-offset-4 transition hover:text-emerald-800"
              >
                קראו איך פותחים קטלוג ומקבלים הזמנות
              </Link>
              .
            </p>
          </div>
          <HeroVisual />
        </div>
      </section>

      <DealCatalog />
      <nav aria-label="דילים נבחרים" className="mx-auto flex max-w-7xl flex-wrap justify-center gap-3 px-4 py-5 text-sm font-bold text-violet-900">
        <Link href="/deals#all-categories" className="underline underline-offset-4">כל קטגוריות הדילים</Link>
        <Link href="/deals/804" className="underline underline-offset-4">חיתולי טטרה במבצע</Link>
        <Link href="/deals/805" className="underline underline-offset-4">חיתולי פלנל</Link>
        <Link href="/deals/65082" className="underline underline-offset-4">מארזי מגבונים</Link>
        <Link href="/deals/89141" className="underline underline-offset-4">שמיכות במבוק</Link>
        <Link href="/deals/96409" className="underline underline-offset-4">סוללות דוראסל 2032</Link>
      </nav>
      <section aria-labelledby="join-washop-heading" className="border-b border-emerald-100 bg-white py-10 sm:py-12">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:px-8">
          <div>
            <p className="text-sm font-black text-emerald-700">בונים יחד מקום לגילוי עסקים בישראל</p>
            <h2 id="join-washop-heading" className="mt-2 text-3xl font-black leading-tight text-zinc-950">בעלי עסק? יש לכם מקום במיזם וואשופ</h2>
            <p className="mt-4 leading-8 text-zinc-700">
              לקוחות לא תמיד מכירים את שם העסק שלכם או יודעים היכן למצוא את הקישור לוואטסאפ.
              וואשופ נועדה לרכז חנויות ונותני שירות בספרייה שאפשר לחפש בה לפי תחום ואזור.
              אנחנו מזמינים עסקים שרוצים להיות חלק מהמיזם לשלוח פרטים לבדיקה ידנית.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4">
              <TrackedActionLink
                href="/add-store"
                eventName="seller_cta_click"
                eventProperties={{ destination: "/add-store", source: "homepage_business_mission", locale: "he" }}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-emerald-600 px-6 text-base font-black text-white transition hover:bg-emerald-700"
              >הגשת העסק להצטרפות</TrackedActionLink>
              <Link href="/about" className="inline-flex min-h-11 items-center font-bold text-emerald-800 underline underline-offset-4">הכירו את הרעיון מאחורי וואשופ</Link>
            </div>
            <p className="mt-3 text-sm leading-7 text-zinc-600">אפשר להתחיל במייל, גם בלי אתר או קטלוג מוכן. הפרסום מותנה בבדיקת העסק ואישורו.</p>
          </div>
          <ol className="grid gap-3">
            {[
              ["מקום ברור להציג את העסק", "כרטיס עם תיאור הפעילות, תחום ואזור שירות, ודרך לפנות אליכם."],
              ["פניות שמגיעות ישירות אליכם", "הלקוח ממשיך לשיחה עם העסק; אתם מנהלים את המענה, ההזמנה והשירות."],
              ["מיזם שמתפתח עם העסקים שבו", "עוד עסקים מתאימים יכולים להפוך את הספרייה לשימושית יותר. זו המטרה שלנו, בלי הבטחה לכמות פניות."],
            ].map(([title, description], index) => (
              <li key={title} className="rounded-xl border border-emerald-100 bg-white p-5">
                <h3 className="font-black text-zinc-950"><span className="me-2 text-emerald-700">{index + 1}.</span>{title}</h3>
                <p className="mt-2 text-sm leading-7 text-zinc-600">{description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="home-search-band py-7 sm:py-8">
        <div className="mx-auto w-full max-w-4xl px-4 sm:px-6">
          <form action="/shops" className="relative">
            <label className="sr-only" htmlFor="home-search">
              חיפוש חנות, קטגוריה, עיר או מוצר
            </label>
            <Search
              className="pointer-events-none absolute right-5 top-1/2 size-6 -translate-y-1/2 text-zinc-400"
              aria-hidden="true"
            />
            <ResponsiveSearchInput
              id="home-search"
              name="q"
              desktopPlaceholder="חפשו חנות, קטגוריה, עיר או מוצר"
              mobilePlaceholder="חפשו עיר, מוצר או חנות"
              dir="rtl"
              className="h-16 w-full rounded-full border border-white/80 bg-white pr-14 pl-24 text-sm font-bold text-zinc-950 shadow-2xl shadow-emerald-950/20 outline-none transition placeholder:text-sm placeholder:text-zinc-400 focus:border-emerald-300 focus:ring-4 focus:ring-white/35 sm:pl-32 sm:text-lg sm:placeholder:text-lg"
            />
            <button
              type="submit"
              className="absolute left-2 top-1/2 inline-flex h-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#008f72] px-5 text-sm font-black text-white transition hover:bg-[#007f62]"
            >
              חיפוש
            </button>
          </form>
        </div>
      </section>

      <section className="home-mint-band py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="חנויות מומלצות"
            title="חנויות וואטסאפ שכבר אפשר לגלות"
            description="התחלה נקייה עם חנויות מאושרות, קטגוריות פעילות ומקום להוסיף עוד עסקים איכותיים."
          />
          <div className="mx-auto mt-8 grid max-w-6xl gap-4 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm shadow-emerald-950/5 lg:grid-cols-[1fr_auto] lg:items-center">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-black text-emerald-800 ring-1 ring-emerald-200">
                <Sparkles className="size-3.5" aria-hidden="true" />
                הטבת וואשופ
              </p>
              <h3 className="mt-3 text-2xl font-black text-zinc-950">
                הטבות מיוחדות ללקוחות וואשופ
              </h3>
              <p className="mt-2 max-w-3xl text-sm font-bold leading-7 text-zinc-600">
                בחלק מהחנויות תוכלו לבקש הטבה מיוחדת כשאתם פונים דרך וואשופ.
                המטרה שלנו היא לעודד קשר ישיר, שירות טוב ומחיר הוגן יותר בין
                הלקוח לבית העסק.
              </p>
            </div>
            <Link
              href="/shops"
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-black text-white transition hover:bg-emerald-700"
            >
              גלו חנויות עם הטבת וואשופ
            </Link>
          </div>
          <div className="mx-auto mt-6 grid max-w-6xl gap-6 lg:grid-cols-2">
            {featuredShops.map((shop) => (
              <ShopCard
                key={shop.id}
                shop={shop}
                description={shop.featuredDescription}
                surface="homepage"
              />
            ))}
          </div>
        </div>
      </section>

      <HomeStoresMomentum />

      <section className="bg-white py-8 sm:py-10">
        <div className="mx-auto grid w-full max-w-7xl gap-5 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="rounded-2xl border border-white/70 bg-white p-6 shadow-sm shadow-emerald-950/10">
            <h2 className="text-2xl font-black text-zinc-950">
              אנחנו כאן כדי להישאר
            </h2>
            <p className="mt-3 text-base font-bold leading-8 text-zinc-700">
              וואשופ נבנית לטווח ארוך. במהלך השנים נמשיך לצרף לכאן חנויות
              ומוכרים שנבדקים בקפידה. אנחנו לא ממהרים למלא את האינדקס: כל עסק
              נבדק ידנית, כדי שללקוחות תהיה אפשרות לגלות חנויות טובות יותר
              ולפנות אליהן בביטחון.
            </p>
          </div>
          <div className="rounded-2xl border border-white/70 bg-white p-6 shadow-sm shadow-emerald-950/10">
            <h2 className="text-2xl font-black text-zinc-950">
              נרשמים בישראל. נחשפים גם לעולם.
            </h2>
            <p className="mt-3 text-base font-bold leading-8 text-zinc-700">
              חנות שאושרה לוואשופ יכולה להופיע גם בעמוד הגלובלי ולהיחשף
              ללקוחות מחוץ לישראל. אין בכך הבטחה לפניות, למכירות או למשלוח
              בינלאומי. זמינות, יעדי משלוח, תשלום והחזרות מסוכמים ישירות בין
              המוכר ללקוח.
            </p>
          </div>
        </div>
      </section>

      <section id="categories" className="bg-white py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="קטגוריות"
            title="גלו חנויות לפי תחום"
            description="עברו בין תחומים שבהם כבר יש חנויות ועסקים שאושרו ידנית, או שלחו חנות מתאימה לבדיקה כדי שנבחן אם היא יכולה להצטרף."
          />
          <div className="mt-10">
            <CategoryGrid />
          </div>
        </div>
      </section>

      <section className="home-fresh-band py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="מדריך קצר"
            title="איך מגלים חנויות וואטסאפ בוואשופ?"
            description="בספריית החנויות אפשר למצוא עסקים פעילים ולפנות אליהם ישירות."
          />
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
              <h3 className="text-xl font-black text-zinc-950">מהי חנות וואטסאפ?</h3>
              <p className="mt-3 leading-8 text-zinc-700">
                עסק שמציג מוצרים או שירותים בקטלוג וואטסאפ ומאפשר ללקוחות לשאול,
                לברר ולהתקדם ישירות מול המוכר.
              </p>
              <Link href="/blog/hanut-virtualit-bewhatsapp" className="mt-4 inline-flex text-sm font-black text-emerald-700 hover:text-emerald-800">
                מדריך לחנות וירטואלית בעברית
              </Link>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
              <h3 className="text-xl font-black text-zinc-950">אינדקס חנויות וואטסאפ בישראל</h3>
              <p className="mt-3 leading-8 text-zinc-700">
                מחפשים לפי תחום, עיר או מוצר, קוראים על העסק ופותחים את הקטלוג
                או השיחה הישירה כשמוצאים חנות מתאימה.
              </p>
              <Link href="/shops" className="mt-4 inline-flex text-sm font-black text-emerald-700 hover:text-emerald-800">
                חנויות וואטסאפ בישראל
              </Link>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
              <h3 className="text-xl font-black text-zinc-950">מוכרים דרך קטלוג וואטסאפ?</h3>
              <p className="mt-3 leading-8 text-zinc-700">
                אפשר להשאיר פרטים לבדיקה ידנית. הקטגוריות נקבעות לאחר בחינת
                העסק, ופרסום אינו אוטומטי.
              </p>
              <Link href="/add-store" className="mt-4 inline-flex text-sm font-black text-emerald-700 hover:text-emerald-800">
                שליחת חנות וואטסאפ לבדיקה
              </Link>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-5 shadow-sm">
              <h3 className="text-xl font-black text-zinc-950">שירות ישיר וברור</h3>
              <p className="mt-3 leading-8 text-zinc-700">
                החנות אחראית למחיר, לזמינות, לתשלום, למשלוח ולשירות. מדריך
                השירות מסביר איך עסקים יכולים לשמור על תקשורת מסודרת בוואטסאפ.
              </p>
              <Link href="/blog/sherut-lakohot-bewhatsapp-laasakim" className="mt-4 inline-flex text-sm font-black text-emerald-700 hover:text-emerald-800">
                שירות לקוחות בוואטסאפ
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="למה וואטסאפ"
            title="קנייה ישירה, מהירה ופשוטה יותר"
            description="חנויות וואטסאפ בישראל מאפשרות חוויית קנייה קרובה יותר למוכר ופחות תלויה במערכות מסובכות."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {benefits.map((benefit) => {
              const Icon = benefit.icon;

              return (
                <div
                  key={benefit.title}
                  className="rounded-lg border border-emerald-950/10 bg-white p-5 text-center shadow-sm"
                >
                  <span className="mx-auto grid size-12 place-items-center rounded-lg bg-[#35C86A] text-foreground">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-base font-black text-zinc-950">
                    {benefit.title}
                  </h3>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="home-whatsapp-band py-14 text-white sm:py-18">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <div>
            <p className="text-sm font-black text-emerald-100">סטנדרט פרסום</p>
            <h2 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
              וואשופ לא מיועד לכל אחד
            </h2>
          </div>
          <div>
            <p className="text-lg leading-9 text-white/90">
              אנחנו רוצים לרכז חנויות וואטסאפ איכותיות, חוקיות ורציניות בלבד.
              כל חנות נבדקת ידנית לפני שהיא מופיעה באתר, כדי שהלקוחות יוכלו
              למצוא עסקים אמיתיים, שירות טוב וקטלוגים שימושיים.
            </p>
            <Link
              href="/seller-rules"
              className="mt-6 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-sm font-black text-[#007f62] transition hover:bg-emerald-50"
            >
              מי יכול לפרסם בוואשופ?
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 overflow-hidden rounded-3xl border border-[#35C86A]/25 bg-emerald-800 p-6 text-white shadow-2xl shadow-emerald-950/15 sm:p-9 lg:grid-cols-[1fr_auto] lg:p-12">
            <div>
              <h2 className="text-3xl font-black leading-tight text-white sm:text-4xl">
                יש לכם חנות וואטסאפ?
              </h2>
              <p className="mt-4 max-w-3xl text-lg leading-9 text-emerald-50">
                שלחו פרטים, ואנחנו נבדוק אם היא מתאימה. חנות שאושרה יכולה לקבל
                חשיפה גם בעמוד הגלובלי של וואשופ, בלי הבטחה לפניות, מכירות או משלוח
                בינלאומי.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <TrackedActionLink
                href="/add-store"
                eventName="seller_cta_click"
                eventProperties={{ destination: "/add-store", source: "homepage_seller_cta", locale: "he" }}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-6 text-base font-black text-emerald-800 shadow-lg shadow-emerald-950/20 transition hover:bg-emerald-50"
              >
                שליחת חנות לבדיקה
              </TrackedActionLink>
              <Link
                href="/partners"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 text-base font-black text-white transition hover:bg-white/20"
              >
                <Handshake className="size-5" aria-hidden="true" />
                תוכנית שותפים
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="home-mint-band py-14 sm:py-18">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader eyebrow="מהבלוג" title="מחשבות על קנייה ישירה בוואטסאפ" />
          <div className="mt-10 grid gap-4">
            {blogPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="group rounded-lg border border-emerald-950/10 bg-white p-6 shadow-sm transition hover:border-emerald-300 hover:shadow-md"
              >
                <p className="text-sm font-bold text-emerald-700">
                  {post.hebrewDate} • {post.gregorianDate}
                </p>
                <h3 className="mt-2 text-2xl font-black text-zinc-950 group-hover:text-emerald-700">
                  {post.title}
                </h3>
                <p className="mt-3 max-w-3xl text-base leading-7 text-zinc-600">
                  {post.excerpt}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-black text-emerald-700">
                  {post.ctaLabel}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-18">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="שאלות נפוצות"
            title="חנות וירטואלית בעברית עם קשר ישיר בוואטסאפ"
            description="וואשופ עוזרת לגלות עסקים וחנויות. הפנייה, התשלום והשירות נשארים ישירות מול העסק."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {faqItems.map(([question, answer]) => (
              <details key={question} className="rounded-xl border border-emerald-300 bg-white p-5">
                <summary className="cursor-pointer text-lg font-black text-zinc-950">{question}</summary>
                <p className="mt-3 leading-7 text-zinc-700">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
