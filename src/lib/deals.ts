import catalog from "@/data/deals.json";
import singles from "@/data/single-deals.json";
import { createChatUrl } from "@/lib/whatsapp";

import { siteConfig } from "@/lib/site";
export { transferPhone } from "@/lib/site";
export type Deal = (typeof catalog)[number] & { image?: string };
export const deals: Deal[] = [
  ...catalog,
  ...singles.map((item) => ({ ...item, count: 1, unit: "יחידות" })),
];
export const money = (agorot: number) => `₪${(agorot / 100).toFixed(2)}`;
export const maxPacks = 10;
export const baseDiscount = 10;
export const increasedDiscount = 15;

// The order total is exact to the agorot. A share of it may need rounding.
export function averageMoney(agorot: number, count: number) {
  const rounded = Math.round(agorot / count);
  return agorot % count === 0 ? money(rounded) : `כ־${money(rounded)}`;
}

export function minimumQuantity(deal: Deal) {
  if (deal.packAgorot < 200) return maxPacks;
  return deal.count === 1 ? 3 : 2;
}

export function orderUnit(deal: Deal) {
  return deal.count === 1 ? "יחידות" : "מארזים";
}

// These deals had only one pack at import time. A fresh stock check can release them.
export function canOrderDirectly(deal: Deal) {
  return deal.available || ["96327", "5713795273393", "23188", "23101"].includes(deal.id);
}

const contents: Record<string, { count: number; unit: string }> = {
  "65082": { count: 256, unit: "מגבונים" },
  "97002": { count: 360, unit: "פדים" },
  "1819": { count: 240, unit: "פדים" },
  "1833": { count: 1, unit: "מכשירי פדי" },
  "9106": { count: 1, unit: "בקבוקים" },
};

export function getOffer(deal: Deal, packs = minimumQuantity(deal)) {
  const minimum = minimumQuantity(deal);
  if (!Number.isInteger(packs) || packs < minimum || packs > maxPacks) {
    throw new RangeError("Invalid pack count");
  }
  const regular = deal.packAgorot * packs;
  const discount = packs > minimum ? increasedDiscount : baseDiscount;
  const total = Math.round(regular * (100 - discount) / 100);
  const itemCount = (deal.count || 1) * packs;
  const quantity = `${itemCount} ${deal.unit}`;
  const extra = contents[deal.id];
  const details = extra ? `${quantity} · ${extra.count * packs} ${extra.unit}` : quantity;
  const title = `${deal.name} · ${quantity}`;
  const label = `${packs} ${orderUnit(deal)}`;
  const saving = regular - total;
  return { packs, regular, total, saving, itemCount, discount, quantity, details, title, label };
}

export function offerText(deal: Deal) {
  const offer = getOffer(deal);
  if (offer.packs === maxPacks) return `${offer.label} ב־${offer.discount}% הנחה. דיל בכמות קבועה.`;
  const extra = deal.count === 1 ? "עוד יחידה אחת" : "עוד מארז אחד";
  return `${offer.label} ב־${offer.discount}% הנחה. ${extra}? ${increasedDiscount}% הנחה על כל ההזמנה.`;
}

export function currentOffer(deal: Deal, price: number | undefined, selected?: number) {
  const current = { ...deal, packAgorot: price ?? deal.packAgorot };
  const minimum = minimumQuantity(current);
  const offer = getOffer(current, Math.max(minimum, selected ?? minimum));
  return { offer, minimum, current };
}

export function dealPath(deal: Deal, packs?: number) {
  return `/deals/${deal.id}${packs === undefined ? "" : `?packs=${packs}`}`;
}

export const paymentMethods = ["bit", "PayBox", "העברה בנקאית"] as const;
export type PaymentMethod = typeof paymentMethods[number];

export function getPaymentRequestChat(deal: Deal, offer: ReturnType<typeof getOffer>, method: PaymentMethod) {
  const link = new URL(dealPath(deal, offer.packs), siteConfig.domain);
  link.hash = "order";
  const request = method === "העברה בנקאית"
    ? "שלום וואשופ, אשמח לקבל בקשת תשלום בהעברה בנקאית עם פרטי החשבון להעברה."
    : `שלום וואשופ, אשמח לקבל בקשת תשלום ב־${method} למספר שממנו אני כותב/ת.`;
  const message = [
    request,
    `${deal.name} · מק״ט ${deal.id}`,
    `כמות: ${offer.label}${deal.count > 1 ? ` · סה״כ ${offer.details}` : ""}`,
    `לתשלום: ${money(offer.total)} אחרי ${offer.discount}% הנחה, כולל מע״מ ומשלוח חינם.`,
    link.toString(),
  ].join("\n");
  return createChatUrl(siteConfig.whatsappIntlPhone, message);
}

export function getDealChat(deal: Deal, offer: ReturnType<typeof getOffer>, available: boolean) {
  const item = `${deal.name} (מק״ט ${deal.id})`;
  const message = available
    ? `שלום וואשופ, שילמתי על ${offer.label} של ${item}.\n${deal.count > 1 ? `סה״כ ${offer.details}.\n` : ""}הנחה ${offer.discount}% · מחיר סופי ${money(offer.total)} כולל מע״מ ומשלוח חינם.\nמצרף/ת אישור תשלום.\nשם מלא: \nעיר: \nרחוב ומספר בית: \nדירה וקומה (אם יש): \nהערות למשלוח: `
    : `שלום וואשופ, אשמח לברר זמינות ל־${offer.label} של ${item}.`;
  return createChatUrl(siteConfig.whatsappIntlPhone, message);
}

export function getBulkChat(deal: Deal) {
  return createChatUrl(siteConfig.whatsappIntlPhone, `שלום וואשופ, אשמח לברר מחיר וזמינות להזמנה גדולה של ${deal.name} (מק״ט ${deal.id}).\nכמות ${orderUnit(deal)} מבוקשת: `);
}
