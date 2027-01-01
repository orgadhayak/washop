"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { deliveryWindow } from "@/lib/dealDelivery";
import { money, paymentMethods, type getOffer } from "@/lib/deals";

type Receipt = { number: string; delivery: string; amount: string; method: string; label: string };
const inputStyle = "min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 font-normal";

export function DealOrder({ id, offer, available, refresh, onComplete }: {
  id: string;
  offer: ReturnType<typeof getOffer>;
  available: boolean;
  refresh: () => void;
  onComplete: () => void;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt>();
  const attempt = useRef<{ body: string; token: string } | null>(null);
  const result = useRef<HTMLDivElement>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending || !available) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const order = { ...fields, id, packs: offer.packs, total: offer.total };
    const body = JSON.stringify(order);
    if (attempt.current?.body !== body) attempt.current = { body, token: crypto.randomUUID() };
    setError("");
    setPending(true);
    try {
      const response = await fetch("/api/deal-order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...order, token: attempt.current.token }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "לא התקבל אישור קליטה. נסו שוב.");
        if (response.status === 409) refresh();
        return;
      }
      setReceipt(data);
      onComplete();
      result.current?.scrollIntoView({ block: "center" });
    } catch {
      setError("לא התקבל אישור קליטה. נסו שוב עם אותם פרטים.");
    } finally {
      setPending(false);
    }
  }

  return (
    <div ref={result} className="scroll-mt-36">
      {receipt ? (
        <div className="rounded-xl bg-emerald-50 p-4 leading-7" role="status">
          <h2 className="flex items-center gap-2 text-lg font-black text-emerald-900">
            <CheckCircle2 aria-hidden="true" />ההזמנה התקבלה
          </h2>
          <p>מספר הזמנה <bdi>{receipt.number}</bdi> · {receipt.label} · <bdi>{receipt.amount}</bdi></p>
          <p>צוות וואשופ ישלח למספר שמסרתם בקשת תשלום {receipt.method === "העברה בנקאית" ? "בהעברה בנקאית" : "ב־" + receipt.method}.</p>
          <p className="font-bold">צפי אספקה בכפוף לתשלום <bdi dir="ltr" className="whitespace-nowrap">{receipt.delivery}</bdi></p>
          <p className="text-sm">שמרו את מספר ההזמנה למעקב. ההזמנה ממתינה לתשלום.</p>
        </div>
      ) : (
        <details className="group rounded-xl border border-indigo-200 bg-indigo-50 p-3" hidden={!available && !pending && !error}>
          <summary className="cursor-pointer font-black text-indigo-900">הזמנה באתר וקבלת בקשת תשלום</summary>
          <p className="mt-2 text-sm leading-6">מסיימים כאן את ההזמנה בלי מייל ובלי הרשמה. נשלח בקשת תשלום לטלפון שלכם ונוציא את המשלוח לאחר התשלום.</p>
          <form method="post" onSubmit={submit} className="mt-3">
            <fieldset disabled={pending} className="grid gap-3 text-sm font-bold sm:grid-cols-2">
              <label>שם מלא<input className={inputStyle} name="name" autoComplete="name" maxLength={80} required /></label>
              <label>טלפון נייד<input className={inputStyle} name="phone" dir="ltr" type="tel" autoComplete="tel" pattern="05[0-9 \-]{8,12}" maxLength={14} required /></label>
              <label>יישוב<input className={inputStyle} name="city" autoComplete="address-level2" maxLength={60} required /></label>
              <label>רחוב, מספר בית ודירה<input className={inputStyle} name="address" autoComplete="street-address" maxLength={160} required /></label>
              <label className="sm:col-span-2">איך תרצו לשלם?
                <select className={inputStyle} name="method" required defaultValue="">
                  <option value="" disabled>בחרו אמצעי תשלום</option>
                  {paymentMethods.map((method) => <option key={method}>{method}</option>)}
                </select>
              </label>
            </fieldset>
            <p className="mt-3 text-sm">{offer.label} · משלוח חינם בישראל · {deliveryWindow} בכפוף לתשלום</p>
            <p className="mt-1 text-sm"><Link href="/terms" className="underline">תנאי רכישה</Link> · <Link href="/returns" className="underline">החזרות</Link> · <Link href="/privacy" className="underline">פרטיות</Link></p>
            {error && <p role="alert" className="mt-2 font-bold text-red-800">{error}</p>}
            <button disabled={pending || !available} className="mt-3 min-h-12 w-full rounded-xl bg-indigo-700 px-3 py-2 font-bold text-white disabled:opacity-60">
              {pending ? "שולחים את ההזמנה…" : <>ביצוע הזמנה בסך <bdi>{money(offer.total)}</bdi></>}
            </button>
          </form>
        </details>
      )}
    </div>
  );
}
