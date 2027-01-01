import { NextResponse } from "next/server";
import { deals, dealPath, getOffer, maxPacks, minimumQuantity, money, paymentMethods } from "@/lib/deals";
import { estimatedDelivery } from "@/lib/dealDelivery";
import { sendSiteEmail } from "@/lib/email";
import { siteConfig } from "@/lib/site";
import { getDealQuote } from "@/lib/topmed";

const catalog = new Map(deals.map((deal) => [deal.id, deal]));
const invalid = () => NextResponse.json({ error: "בדקו את פרטי ההזמנה ונסו שוב." }, { status: 400 });

function field(value: unknown, length: number) {
  if (typeof value !== "string" || value.length > length || /[\r\n\0]/.test(value)) return "";
  return value.trim();
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== siteConfig.domain && origin !== new URL(request.url).origin) return invalid();
  if (!request.headers.get("content-type")?.startsWith("application/json")) return invalid();
  const body = await request.json().catch(() => null);
  if (!body) return invalid();
  const deal = catalog.get(body.id);
  const name = field(body.name, 80);
  const phone = field(body.phone, 20).replace(/[ -]/g, "");
  const city = field(body.city, 60);
  const address = field(body.address, 160);
  const token = field(body.token, 36);
  if (!deal || !name || !city || !address || !/^05\d{8}$/.test(phone) ||
      !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(token) || !paymentMethods.includes(body.method) ||
      !Number.isInteger(body.packs) || body.packs < 2 || body.packs > maxPacks ||
      !Number.isSafeInteger(body.total) || body.total < 1) return invalid();

  const quote = await getDealQuote(deal);
  if (!quote?.available || quote.stock < body.packs) {
    return NextResponse.json({ error: "הכמות שבחרתם אינה זמינה כרגע. בדקו את המלאי ובחרו כמות מחדש." }, { status: 409 });
  }
  const current = { ...deal, packAgorot: quote.packAgorot };
  if (body.packs < minimumQuantity(current)) {
    return NextResponse.json({ error: "כמות המינימום השתנתה. בדקו את פרטי הדיל מחדש." }, { status: 409 });
  }
  const offer = getOffer(current, body.packs);
  if (offer.total !== body.total) {
    return NextResponse.json({ error: "המחיר השתנה. בדקו את הסכום המעודכן לפני השליחה." }, { status: 409 });
  }
  const number = token.slice(0, 13).toUpperCase();
  const delivery = estimatedDelivery(new Date());
  const text = [
    `הזמנת וואשופ ${number} · ממתינה לבקשת תשלום`,
    `${deal.name} · מק״ט ${deal.id}`,
    `${offer.label} · ${offer.details}`,
    `לתשלום: ${money(offer.total)} כולל מע״מ ומשלוח חינם, אחרי ${offer.discount}% הנחה`,
    `אמצעי תשלום: ${body.method}`,
    `שם: ${name}`, `טלפון: ${phone}`, `כתובת: ${city}, ${address}`,
    `צפי אספקה בכפוף לתשלום: ${delivery}`,
    new URL(dealPath(deal, offer.packs), siteConfig.domain).href,
  ].join("\n");
  try {
    await sendSiteEmail({
      subject: `[וואשופ] הזמנה ${number} · ${body.method}`,
      text,
      html: `<div dir="rtl" style="white-space:pre-line">${text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</div>`,
      idempotencyKey: `washop-order-${token}`,
    });
  } catch {
    return NextResponse.json({ error: "לא התקבל אישור קליטה. נסו שוב עם אותם פרטים או פנו אלינו בוואטסאפ." }, { status: 503 });
  }
  return NextResponse.json({ number, delivery, amount: money(offer.total), method: body.method, label: offer.label });
}
