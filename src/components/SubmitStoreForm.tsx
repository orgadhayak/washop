"use client";

import Link from "next/link";
import { FormEvent, useRef, useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { trackSafeEvent } from "@/lib/analytics";

type FormState = {
  storeName: string;
  contactName: string;
  phone: string;
  email: string;
  city: string;
  catalogUrl: string;
  description: string;
  legalConfirmed: boolean;
  confirmEmail: string;
};

const successMessage =
  "הפרטים נשלחו בהצלחה. הבקשה ממתינה לבדיקה, אימות ואישור של צוות וואשופ. אם חסרים פרטים או שאין לכם עדיין קטלוג וואטסאפ, נחזור אליכם וננסה לעזור בהכוונה ראשונית.";

const initialState: FormState = {
  storeName: "",
  contactName: "",
  phone: "",
  email: "",
  city: "",
  catalogUrl: "",
  description: "",
  legalConfirmed: false,
  confirmEmail: "",
};

export function SubmitStoreForm() {
  const [form, setForm] = useState(initialState);
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">(
    "idle",
  );
  const [message, setMessage] = useState("");
  const started = useRef(false);

  function trackStart() {
    if (started.current) return;
    started.current = true;
    trackSafeEvent("add_store_start", { source: "add_store", locale: "he" });
  }

  function updateField<K extends keyof FormState>(field: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    trackStart();
    setStatus("loading");
    setMessage("");

    try {
      const response = await fetch("/api/add-store", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = (await response.json()) as { success?: boolean; message?: string; error?: string };

      if (!response.ok) {
        throw new Error(result.error ?? "לא הצלחנו לשלוח את הטופס.");
      }

      setStatus("success");
      if (result.success) {
        trackSafeEvent("add_store_complete", { source: "add_store", locale: "he" });
      }
      setMessage(result.message ?? successMessage);
      setForm(initialState);
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "אירעה שגיאה בשליחה.");
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onFocusCapture={trackStart}
      className="space-y-5 rounded-lg border border-emerald-950/10 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="hidden" aria-hidden="true">
        <label>
          אימייל לאימות
          <input
            tabIndex={-1}
            autoComplete="off"
            value={form.confirmEmail}
            onChange={(event) => updateField("confirmEmail", event.target.value)}
          />
        </label>
      </div>

      <div className="rounded-lg bg-emerald-50 p-4 text-sm font-bold leading-7 text-emerald-900">
        כדי לשלוח בקשה, השאירו מייל ואשרו את תנאי הפרסום. אפשר להוסיף שם עסק,
        אזור שירות או קישור לקטלוג כדי לעזור לצוות בבדיקה.
      </div>

      <TextInput
        label="אימייל ליצירת קשר"
        value={form.email}
        onChange={(value) => updateField("email", value)}
        inputMode="email"
        dir="ltr"
        required
      />

      <details className="rounded-lg border border-zinc-200 p-4">
        <summary className="cursor-pointer font-bold text-emerald-800">הוספת פרטים על העסק (רשות)</summary>
        <div className="mt-4 space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <TextInput
              label="מספר וואטסאפ / טלפון"
              value={form.phone}
              onChange={(value) => updateField("phone", value)}
              inputMode="tel"
            />
            <TextInput
              label="שם העסק"
              value={form.storeName}
              onChange={(value) => updateField("storeName", value)}
            />
            <TextInput
              label="שם איש קשר"
              value={form.contactName}
              onChange={(value) => updateField("contactName", value)}
            />
            <TextInput
              label="עיר"
              value={form.city}
              onChange={(value) => updateField("city", value)}
            />
            <TextInput
              label="קישור לקטלוג או לאתר (אם יש)"
              value={form.catalogUrl}
              onChange={(value) => updateField("catalogUrl", value)}
              dir="ltr"
            />
          </div>

          <TextArea
            label="מה העסק מציע ולמי?"
            value={form.description}
            onChange={(value) => updateField("description", value)}
          />
        </div>
      </details>

      <label className="flex items-start gap-3 rounded-lg border border-zinc-200 bg-zinc-50 p-4 text-sm font-bold leading-7 text-zinc-800">
        <input
          type="checkbox"
          checked={form.legalConfirmed}
          required
          onChange={(event) => updateField("legalConfirmed", event.target.checked)}
          className="mt-1 size-4 shrink-0 accent-emerald-600"
        />
        <span>
          אני מאשר/ת שהפרטים שנשלחו נכונים, ושאם מדובר בחנות או עסק, הפעילות
          היא חוקית ועומדת ב
          <Link href="/seller-rules" className="text-emerald-700 underline">
            תנאי הפרסום של וואשופ
          </Link>
          .
        </span>
      </label>

      {message ? (
        <div
          className={`rounded-lg p-4 text-sm font-bold ${
            status === "success"
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
          role="status"
        >
          {message}
        </div>
      ) : null}

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-5 text-base font-black text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:w-auto"
      >
        {status === "loading" ? (
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
        ) : status === "success" ? (
          <CheckCircle2 className="size-5" aria-hidden="true" />
        ) : (
          <Send className="size-5" aria-hidden="true" />
        )}
        שליחת פרטים לוואשופ
      </button>
    </form>
  );
}

type TextInputProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  inputMode?: "email" | "tel" | "text";
  dir?: "rtl" | "ltr";
};

function TextInput({
  label,
  value,
  onChange,
  required,
  inputMode = "text",
  dir = "rtl",
}: TextInputProps) {
  return (
    <label className="block">
      <span className="text-sm font-black text-zinc-950">{label}</span>
      <input
        type={inputMode === "email" ? "email" : inputMode === "tel" ? "tel" : "text"}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        inputMode={inputMode}
        autoComplete={inputMode === "email" ? "email" : inputMode === "tel" ? "tel" : undefined}
        dir={dir}
        className="mt-2 h-12 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 text-zinc-950 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}

type TextAreaProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
};

function TextArea({ label, value, onChange, required }: TextAreaProps) {
  return (
    <label className="block">
      <span className="text-sm font-black text-zinc-950">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        rows={6}
        className="mt-2 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-zinc-950 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-4 focus:ring-emerald-100"
      />
    </label>
  );
}
