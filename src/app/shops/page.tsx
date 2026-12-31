import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, HelpCircle, ShoppingBag } from "lucide-react";
import { ShopsDirectory } from "@/components/ShopsDirectory";
import { TrackedActionLink } from "@/components/TrackedActionLink";
import { approvedShops } from "@/data/shops";
import { getActiveCategoriesWithCounts } from "@/lib/category-stats";
import { siteConfig } from "@/lib/site";
import { absoluteUrl } from "@/lib/utils";

export async function generateMetadata({ searchParams }: ShopsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const hasFilter = ["q", "category", "city"].some((key) => readParam(params, key));
  const title = "חנויות וואטסאפ בישראל לפי עיר וקטגוריה בוואשופ";
  const description = "גלו חנויות וואטסאפ ועסקים ישראליים שנבדקו ידנית. חפשו לפי קטגוריה, עיר, מוצר או שם עסק ופנו ישירות לבית העסק.";

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/shops" },
    robots: hasFilter ? { index: false, follow: true } : { index: true, follow: true },
    openGraph: { title, description, url: "/shops", type: "website", siteName: siteConfig.name, images: [siteConfig.ogImage] },
    twitter: { card: "summary_large_image", title, description },
  };
}

type ShopsPageProps = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(
  params: Record<string, string | string[] | undefined> | undefined,
  key: string,
) {
  const value = params?.[key];
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

const directoryFaq = [
  ["איך מוצאים חנות בוואטסאפ?", "מחפשים לפי שם, עיר, קטגוריה או מוצר, פותחים את כרטיס העסק ועוברים לקטלוג או לשיחה ישירה."],
  ["האם וואשופ מבצעת את העסקה?", "לא. וואשופ היא אינדקס גילוי. המחיר, התשלום, המשלוח, ההחזרות והשירות מסוכמים ישירות מול העסק."],
  ["איך מוסיפים עסק לאינדקס?", "שולחים את פרטי העסק בעמוד הוספת חנות. הצוות בודק כל בקשה ידנית, והגשה אינה מבטיחה אישור."],
];

export default async function ShopsPage({ searchParams }: ShopsPageProps) {
  const params = await searchParams;
  const initialQuery = readParam(params, "q");
  const initialCategory = readParam(params, "category");
  const initialCity = readParam(params, "city");
  const activeCategories = getActiveCategoriesWithCounts();
  const shopsByCity = Array.from(new Set(approvedShops.map((shop) => shop.city)))
    .sort((first, second) => first.localeCompare(second, "he"))
    .map((city) => ({
      city,
      shops: approvedShops.filter((shop) => shop.city === city),
    }));
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "אינדקס חנויות ועסקים בוואטסאפ",
      url: absoluteUrl("/shops"),
      inLanguage: "he-IL",
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      name: "חנויות וואטסאפ מאושרות בישראל",
      itemListElement: approvedShops.map((shop, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/shop/${shop.slug}`),
        name: shop.name,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "וואשופ", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "חנויות ועסקים בוואטסאפ", item: absoluteUrl("/shops") },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: directoryFaq.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ];

  return (
    <div className="py-8 sm:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-sm font-black tracking-normal text-emerald-700">
            ספריית חנויות
          </p>
          <h1 className="mt-2 text-3xl font-black leading-tight text-zinc-950 sm:text-5xl">
            אינדקס חנויות ועסקים בוואטסאפ
          </h1>
          <div className="mx-auto mt-5 max-w-3xl space-y-4 text-lg leading-8 text-zinc-600">
            <p>
              וואשופ מרכזת חנויות וואטסאפ ונותני שירות ישראליים שעברו בדיקה
              ידנית לפני פרסום. אפשר לחפש לפי עיר, קטגוריה, מוצר או שם חנות,
              לפתוח קטלוג וואטסאפ פעיל ולפנות ישירות למוכר בלי שוואשופ הופכת
              לצד בעסקה. לפני רכישה חשוב לבדוק מול בעל העסק מחיר, זמינות,
              תשלום, משלוח, החזרות ואחריות. המטרה היא לעזור לכם לגלות עסקים
              אמיתיים וברורים, ולתת למוכרים רציניים מקום מסודר להופיע בו.
            </p>
          </div>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <TrackedActionLink
              href="/add-store"
              eventName="seller_cta_click"
              eventProperties={{ destination: "/add-store", source: "directory_business_invitation", locale: "he" }}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-black text-white transition hover:bg-emerald-700"
            >
              בעלי עסק או נותני שירות? הצטרפו לוואשופ
            </TrackedActionLink>
            <Link
              href="/blog/hanut-virtualit-bewhatsapp"
              className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-200 bg-white px-5 text-sm font-black text-emerald-700 transition hover:bg-emerald-50"
            >
              מדריך לפתיחת קטלוג וואטסאפ
            </Link>
          </div>
        </div>

        <div className="mx-auto mt-7 max-w-6xl rounded-xl border border-emerald-200 bg-white p-4 shadow-sm shadow-emerald-950/5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-black text-zinc-950">
              קטגוריות פעילות:
            </span>
            {activeCategories.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-black text-emerald-800 ring-1 ring-emerald-200 transition hover:bg-emerald-100"
              >
                {category.name} · {category.approvedStoreCount}
              </Link>
            ))}
          </div>
        </div>

        <section className="mx-auto mt-4 max-w-6xl rounded-xl border border-emerald-200 bg-white p-4 shadow-sm shadow-emerald-950/5">
          <h2 className="text-sm font-black text-zinc-950">
            חנויות וואטסאפ פעילות לפי עיר
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {shopsByCity.map(({ city, shops }) => (
              <div key={city} className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                <Link
                  href={`/shops?city=${encodeURIComponent(city)}`}
                  className="font-black text-emerald-700 transition hover:text-emerald-800"
                >
                  {city}
                </Link>
                <span aria-hidden="true" className="text-zinc-300">•</span>
                {shops.map((shop, index) => (
                  <span key={shop.slug} className="inline-flex items-center gap-x-2">
                    {index > 0 ? <span aria-hidden="true" className="text-zinc-300">,</span> : null}
                    <Link
                      href={`/shop/${shop.slug}`}
                      className="font-bold text-zinc-700 transition hover:text-emerald-700"
                    >
                      {shop.name}
                    </Link>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </section>

        <aside className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
          <h2 className="text-xl font-black text-zinc-950">העסק שלכם עוד לא מופיע בספרייה?</h2>
          <p className="mt-2 leading-7 text-zinc-700">וואשופ מתרחבת עם חנויות ונותני שירות ישראליים שרוצים שלקוחות יגלו אותם ויפנו אליהם ישירות. אפשר להגיש בקשה גם בלי אתר או קטלוג מוכן; מתחילים במייל ליצירת קשר.</p>
          <TrackedActionLink href="/add-store" eventName="seller_cta_click" eventProperties={{ destination: "/add-store", source: "directory_business_explainer", locale: "he" }} className="mt-3 inline-flex min-h-11 items-center font-black text-emerald-800 underline underline-offset-4">להגשת העסק לבדיקה</TrackedActionLink>
        </aside>

        <div className="mt-6">
          <ShopsDirectory
            initialQuery={initialQuery}
            initialCategory={initialCategory}
            initialCity={initialCity}
          />
        </div>

        <div className="mx-auto mt-10 grid max-w-6xl gap-5 lg:grid-cols-2">
          <section className="rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                <HelpCircle className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-2xl font-black text-zinc-950">
                  איך משתמשים בוואשופ?
                </h2>
                <p className="mt-3 leading-8 text-zinc-700">
                  בוחרים חנות, פותחים את קטלוג הוואטסאפ או שולחים הודעה,
                  ומבררים את כל הפרטים ישירות עם בעל העסק. וואשופ עוזרת בגילוי
                  ובסינון ידני, אבל ההזמנה, התשלום והשירות מתנהלים בין הלקוח
                  למוכר.
                </p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-white text-emerald-700">
                <CheckCircle2 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-2xl font-black text-zinc-950">
                  מה לבדוק לפני שקונים?
                </h2>
                <p className="mt-3 leading-8 text-zinc-700">
                  בדקו מחיר סופי, זמינות, משלוחים, דרך תשלום, מדיניות ביטול,
                  החזרות ואחריות. אם מדובר בשירות, בדקו מה כלול, לוחות זמנים
                  והמשך תמיכה.
                </p>
              </div>
            </div>
          </section>
        </div>

        <section className="mx-auto mt-6 max-w-6xl rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-2 text-sm font-black text-emerald-700">
                <ShoppingBag className="size-4" aria-hidden="true" />
                מדריכים שימושיים
              </p>
              <h2 className="mt-2 text-2xl font-black text-zinc-950">
                רוצים להבין טוב יותר חנויות וואטסאפ?
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                href="/blog/hanut-virtualit-bewhatsapp"
                className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-800 transition hover:bg-emerald-100"
              >
                חנות וירטואלית בוואטסאפ
              </Link>
              <Link
                href="/blog/sherut-lakohot-bewhatsapp-laasakim"
                className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-800 transition hover:bg-emerald-100"
              >
                שירות לקוחות בוואטסאפ
              </Link>
              <Link
                href="/blog/taknon-hanut-virtualit"
                className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-800 transition hover:bg-emerald-100"
              >
                תקנון ומדיניות לחנות
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto mt-6 max-w-6xl">
          <h2 className="text-2xl font-black text-zinc-950">שאלות נפוצות על האינדקס</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {directoryFaq.map(([question, answer]) => (
              <details key={question} className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                <summary className="cursor-pointer font-black text-zinc-950">{question}</summary>
                <p className="mt-2 text-sm leading-7 text-zinc-700">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
