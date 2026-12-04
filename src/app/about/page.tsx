import { siteConfig } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { TrackedActionLink } from "@/components/TrackedActionLink";
import {
  BadgeCheck,
  Handshake,
  MessageCircle,
  Store,
  type LucideIcon,
} from "lucide-react";

export const metadata: Metadata = {
  title: {
    absolute: "אודות WaShop – אינדקס חנויות וואטסאפ בישראל",
  },
  description:
    "WaShop הוא אינדקס ישראלי לחנויות ולעסקים שפועלים דרך וואטסאפ, עם בדיקה ידנית ופנייה ישירה בין הלקוח למוכר.",
  openGraph: { title: "אודות וואשופ — מיזם לגילוי עסקים בוואטסאפ", description: "הכירו את מיזם וואשופ: ספרייה של חנויות ונותני שירות, בדיקה ידנית וקשר ישיר. כך בעלי עסקים יכולים לקחת חלק.", url: "/about", type: "website", locale: "he_IL", images: [{ url: siteConfig.ogImage, width: 1200, height: 630, alt: "אודות וואשופ — מיזם לגילוי עסקים בוואטסאפ" }] },
  twitter: { card: "summary_large_image", title: "אודות וואשופ — מיזם לגילוי עסקים בוואטסאפ", description: "הכירו את מיזם וואשופ: ספרייה של חנויות ונותני שירות, בדיקה ידנית וקשר ישיר. כך בעלי עסקים יכולים לקחת חלק.", images: [siteConfig.ogImage] },
  alternates: {
    canonical: "/about",
  },
};

const aboutHighlights: Array<{ label: string; icon: LucideIcon }> = [
  { label: "חנויות אמיתיות", icon: Store },
  { label: "קשר ישיר", icon: MessageCircle },
  { label: "בדיקה ידנית", icon: BadgeCheck },
];

export default function AboutPage() {
  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-black text-emerald-700">אודות</p>
        <h1 className="mt-2 text-4xl font-black leading-tight text-zinc-950 sm:text-5xl">
          וואשופ הוא אינדקס לחנויות וואטסאפ שנבדקות ידנית
        </h1>
        <div className="mt-6 space-y-5 text-lg leading-9 text-zinc-600">
          <p>
            הרבה עסקים ישראליים עובדים היום קודם כל דרך וואטסאפ: קטלוג, שיחה
            קצרה, תמונות, מחיר וסגירת הזמנה ישירה. וואשופ נועד להפוך את החנויות
            האלה לקלות יותר לגילוי.
          </p>
          <p>
            האתר מחבר בין לקוחות לבין חנויות ונותני שירות שמקבלים פניות דרך
            קטלוג וואטסאפ או הודעות. העסק מציג מה הוא מציע ואיך פונים אליו;
            הקשר, השאלות והתשלום נשארים ישירות מול העסק.
          </p>
          <p>
            כל חנות נבדקת ידנית לפני פרסום. המטרה היא להציג ספרייה שימושית של
            חנויות עם פרטים ברורים, ולא רשימה אינסופית של קישורים לא בדוקים.
          </p>
          <p>
            וואשופ אינו בונה חנויות, אינו מנהל שירות לקוחות עבור עסקים ואינו
            צד לתשלום, למשלוח או להחזרות. העסק והלקוח מסכמים ביניהם את תנאי
            העסקה, ווואשופ נשארת שכבת גילוי עצמאית שאינה קשורה ל־WhatsApp או
            Meta.
          </p>
        </div>

        <section className="mt-10 rounded-xl border border-emerald-200 bg-white p-6">
          <h2 className="text-2xl font-black text-zinc-950">למה אנחנו מזמינים עסקים להצטרף למיזם?</h2>
          <p className="mt-3 leading-8 text-zinc-700">עסק קטן יכול לתת שירות טוב גם בלי להפעיל אתר מסחר גדול. האתגר הוא לעזור למי שעוד לא מכיר אותו להבין מה הוא מציע ולמצוא דרך לפנות אליו. לשם כך אנחנו בונים את וואשופ: מידע מסודר על עסקים, קטגוריות שימושיות וקשר ישיר.</p>
          <p className="mt-3 leading-8 text-zinc-700">המיזם עדיין מתפתח. אנחנו מחפשים בעלי עסקים שמתחברים לרעיון, מציגים מידע אמיתי ומוכנים לתת מענה רציני לפניות. יותר עסקים מתאימים יכולים להרחיב את מבחר התחומים והאזורים באתר; אין בכך הבטחה לתנועה או למכירות.</p>
          <h3 className="mt-5 text-xl font-black text-zinc-950">איך לוקחים חלק?</h3>
          <ol className="mt-3 list-decimal space-y-2 ps-6 leading-8 text-zinc-700">
            <li>משאירים מייל וכמה מילים על העסק דרך טופס ההצטרפות.</li>
            <li>הצוות בודק התאמה ומשלים אתכם פרטים לפי הצורך.</li>
            <li>עסק שאושר יכול להופיע בכרטיס ובקטגוריות המתאימות, עם פנייה ישירה אליו.</li>
          </ol>
        </section>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {aboutHighlights.map(({ label, icon: Icon }) => (
            <div
              key={label}
              className="rounded-lg border border-emerald-950/10 bg-white p-5 shadow-sm"
            >
              <Icon className="size-7 text-emerald-600" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-black text-zinc-950">{label}</h2>
            </div>
          ))}
        </div>

        <section className="mt-10 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
          <h2 className="text-2xl font-black text-zinc-950">בעלי עסק? הצטרפו לאינדקס של וואשופ</h2>
          <p className="mt-3 leading-8 text-zinc-700">
            אם אתם מוכרים מוצרים או נותנים שירות דרך וואטסאפ, אפשר לשלוח את העסק לבדיקה.
            עסק שאושר יכול להופיע עם תיאור, שיוך לקטגוריות וקישור ישיר לפנייה.
            אפשר להתחיל במייל גם אם הקטלוג עדיין בהכנה; הפרסום נעשה לאחר בדיקה ידנית.
          </p>
          <TrackedActionLink
            href="/add-store"
            eventName="seller_cta_click"
            eventProperties={{ destination: "/add-store", source: "about_seller_cta", locale: "he" }}
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-full bg-emerald-600 px-6 text-base font-black text-white transition hover:bg-emerald-700"
          >
            הגשת העסק לפרסום בוואשופ
          </TrackedActionLink>
        </section>

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/shops"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 text-base font-black text-white transition hover:bg-emerald-700"
          >
            מעבר לחנויות
          </Link>
          <Link
            href="/partners"
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-white px-6 text-base font-black text-emerald-700 transition hover:bg-emerald-50"
          >
            <Handshake className="size-5" aria-hidden="true" />
            תוכנית שותפים
          </Link>
        </div>
      </div>
    </div>
  );
}
