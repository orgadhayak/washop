"use client";

import { useEffect, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { PaymentMarks } from "@/components/PaymentMarks";

const messages: Record<string, string[]> = {
  תינוקות: ["הקטנטנים כבר מנהלים את הלו״ז. את ההזמנה נשאיר פשוטה.", "עוד מארז לתיק ההחתלה? אנחנו כאן איתכם!"],
  "אטמים וסוללות": ["את השקט תשאירו לאטמים. אנחנו כאן לכל שאלה.", "בלי רעשי רקע. בוחרים, מעבירים ושולחים אישור."],
  "מגבונים והיגיינה": ["הכתם כבר פה? טוב שיש מגבונים בהישג יד.", "בין הקפה לחולצה תמיד כדאי לשים מגבון."],
  "טיפוח ורחצה": ["תנו לעצמכם רגע של פינוק. את המשלוח תשאירו לנו.", "הזמן שלכם שווה זהב. תשמרו אותו למקלחת ארוכה."],
  "שיניים ופה": ["חיוך גדול, מחיר קטן. אנחנו אוהבים את השילוב הזה!", "שתי דקות לצחצוח, שני צעדים להזמנה."],
  "מזון ושתייה": ["רגע, קודם שלוק. עכשיו אפשר לסגור את הדיל.", "מארז אחד למשרד, אחד לבית. מי אמר שצריך לחלוק?"],
  "חבישה וכפפות": ["מסדרים את ארון העזרה הראשונה? אנחנו איתכם.", "רק שתי ידיים, אבל עוד זוג כפפות תמיד בא טוב."],
  בריאות: ["טוב שיש בבית. טוב עוד יותר שיש עם מי לדבר.", "שאלה על המארז? אנחנו כאן, במרחק הודעה אחת."],
  לבית: ["הכפתור קפץ? יש לנו דיל שתפור עליכם.", "כפתור אחד להזמנה, ועוד כמה לתפירה."],
};
const friendly = [
  "בלי סיסמאות לזכור ובלי טפסים למלא. אנחנו כאן איתכם!",
  "הדיל שלכם, המשלוח עלינו. נשאר רק לשלוח אישור.",
  "סוגרים עניין בשני צעדים. את הריצה למחסן תשאירו לנו.",
  "החלטתם? יופי! עכשיו רק מעבירים ושולחים אישור.",
];

export function PaymentNote({ category }: { category: string }) {
  const [message, setMessage] = useState(messages[category]?.[0] ?? friendly[0]);
  useEffect(() => {
    const options = [...(messages[category] ?? []), ...friendly];
    const frame = requestAnimationFrame(() => setMessage(options[Math.floor(Math.random() * options.length)]));
    return () => cancelAnimationFrame(frame);
  }, [category]);
  return (
    <div className="mt-4 rounded-xl bg-emerald-50 p-4">
      <p className="flex items-center gap-2 font-black text-emerald-900">
        <ShieldCheck className="size-6 shrink-0" aria-hidden="true" />
        תשלום מאובטח באפליקציית bit או PayBox
      </p>
      <p className="mt-1 text-sm font-bold text-zinc-800">בלי לפתוח חשבון בוואשופ ובלי להזין כאן פרטי אשראי.</p>
      <p className="mt-2 font-bold text-violet-800">{message}</p>
      <div className="mt-3"><PaymentMarks /></div>
    </div>
  );
}
