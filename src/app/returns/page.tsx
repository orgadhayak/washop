import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { createChatUrl } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "החזרות וביטול הזמנות בדילים של וואשופ",
  description: "איך מבטלים הזמנה או מחזירים מוצר שנרכש ישירות מוואשופ, מי משלם על המשלוח ומתי מקבלים החזר.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return (
    <article className="mx-auto max-w-3xl px-5 py-10 text-base leading-7">
      <h1 className="text-3xl font-black">החזרות וביטול הזמנות</h1>
      <p className="mt-4">המדיניות חלה על דילים שנרכשו ישירות מוואשופ בישראל, המופעלת בידי נביא נס ישראל בע״מ. לרכישה מחנות עצמאית באינדקס פנו לחנות שממנה קניתם.</p>
      <h2 className="mt-6 text-xl font-black">איך מבטלים או מחזירים?</h2>
      <p className="mt-2">
        שלחו הודעת ביטול עם שם ומספר הזמנה או פרטי הרכישה בוואטסאפ
        {" "}<bdi>{siteConfig.whatsappIntlPhone}</bdi>, במייל <a href={`mailto:${siteConfig.supportEmail}`} className="underline">{siteConfig.supportEmail}</a> או
        בדואר לנביא נס ישראל בע״מ, וינקלר אלתר 8, פתח תקווה 4972104. נוודא את פרטי ההחזרה לפני המשלוח.
      </p>
      <a href={createChatUrl(siteConfig.whatsappIntlPhone, "שלום וואשופ, אשמח לקבל פרטים על החזרת ההזמנה שלי.")} className="mt-3 inline-flex rounded-xl bg-indigo-700 px-4 py-3 font-bold text-white">פנייה בוואטסאפ להחזרה</a>
      <h2 className="mt-6 text-xl font-black">מתי אפשר להחזיר?</h2>
      <p className="mt-2">אפשר לבטל רכישה של מוצר רגיל בתוך 14 ימים מקבלת המוצר או מסמך פרטי העסקה, לפי המאוחר. הזכות כפופה לחריגים שבדין, למשל מוצרים פסידים. אם אתם זכאים לתקופת ביטול מורחבת, היא תחול גם כאן.</p>
      <h2 className="mt-6 text-xl font-black">מי משלם על ההחזרה?</h2>
      <p className="mt-2">במקרה של חרטה, מחזירים בדואר על חשבונכם. במקרה של פגם, מוצר שונה מההזמנה או אי־אספקה במועד, וואשופ תתאם איסוף על חשבונה. אין דמי טיפול או דמי ביטול. להחלפה, פנו אלינו לבדיקת מלאי ולתיאום.</p>
      <h2 className="mt-6 text-xl font-black">מתי מקבלים החזר?</h2>
      <p className="mt-2">נחזיר את הסכום ששולם בתוך 14 ימים מקבלת הודעת הביטול, בהתאם לדין. אם טרם שילמתם, נבטל את בקשת התשלום.</p>
      <Link href="/terms" className="mt-6 inline-block font-bold text-indigo-800 underline">תנאי הרכישה בוואשופ</Link>
    </article>
  );
}
