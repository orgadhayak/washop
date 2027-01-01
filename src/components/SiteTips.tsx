"use client";

import { useEffect, useState } from "react";
import { CirclePause, CirclePlay, MessageCircleMore } from "lucide-react";

const shopping = [
  "שתי עגלות בסופר? כאן מספיק לבחור כמות.",
  "טיפ מהמחסן שלנו — שווה להציץ גם במחיר ליחידה.",
  "יש מקום בארון? בדקו איך עוד מארז משנה את המחיר.",
  "לבית או למשרד? בוחרים לאן נוח לקבל את הדיל.",
  "ראיתם דיל ויש שאלה? העוזר האישי מחכה למטה.",
  "אצלנו רואים את הסכום כולל מע״מ עוד לפני ההזמנה.",
];
const discovery = [
  "מצאתם חנות מעניינת? אפשר לקפוץ ישר לקטלוג שלה.",
  "לפעמים החנות שחיפשתם נמצאת קטגוריה אחת ליד.",
  "יש לכם עסק בוואטסאפ? אפשר להגיש אותו לספרייה.",
  "מאחורי הקטלוג יש עסק. אפשר לפתוח שיחה ישירות מהכרטיס.",
];
const globalTips = [
  "Found a store you like? Open its catalog and take a look.",
  "Have a question about an item? Message the seller from their listing.",
  "Run a WhatsApp store? You can submit it to the directory.",
  "Try another category. Your next find might be there.",
];

export function SiteTips({ english, deals }: { english: boolean; deals: boolean }) {
  const lines = english ? globalTips : deals ? shopping : discovery;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const followPreference = () => setPaused(preference.matches);
    followPreference();
    preference.addEventListener("change", followPreference);
    return () => preference.removeEventListener("change", followPreference);
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(() => setIndex(Math.floor(Math.random() * lines.length)));
    return () => cancelAnimationFrame(frame);
  }, [lines]);
  useEffect(() => {
    document.documentElement.toggleAttribute("data-decor-paused", paused);
    if (paused) return;
    const timer = window.setInterval(() => {
      if (document.hidden) return;
      const step = 1 + Math.floor(Math.random() * (lines.length - 1));
      setIndex(current => (current + step) % lines.length);
    }, 7600);
    return () => window.clearInterval(timer);
  }, [lines, paused]);

  const toggleLabel = english
    ? (paused ? "Play tips and mascot motion" : "Pause tips and mascot motion")
    : (paused ? "הפעלת הטיפים והדמויות" : "השהיית הטיפים והדמויות");
  return (
    <aside className="site-tips" dir={english ? "ltr" : "rtl"} lang={english ? "en" : "he"} aria-label={english ? "Tips from WaShop" : "טיפים מוואשופ"}>
      <div className="tips-inner">
        <MessageCircleMore size={19} aria-hidden="true" />
        <p key={lines[index] || lines[0]}>{lines[index] || lines[0]}</p>
        <button type="button" aria-label={toggleLabel} title={toggleLabel} onClick={() => setPaused(p => !p)}>
          {paused ? <CirclePlay size={19} /> : <CirclePause size={19} />}
        </button>
      </div>
    </aside>
  );
}
