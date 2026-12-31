import catalog from "@/data/deals.json";
import singles from "@/data/single-deals.json";
import { createChatUrl } from "@/lib/whatsapp";

import { dealPhone } from "@/lib/site";
export { dealPhone };
export type Deal = (typeof catalog)[number] & { discount?: number; image?: string };
export const deals: Deal[] = [
  ...catalog,
  ...singles.map((item) => ({ ...item, count: 1, unit: "יחידות" })),
];
export const money = (agorot: number) => `₪${(agorot / 100).toFixed(2)}`;
export const maxPacks = 10;
export const discountPerPack = 5;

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
  const discount = deal.packAgorot < 200
    ? 5
    : Math.min(50, (deal.discount ?? 10) + (packs - minimum) * discountPerPack);
  const total = Math.round(regular * (100 - discount) / 100);
  const quantity = `${(deal.count || 1) * packs} ${deal.unit}`;
  const extra = contents[deal.id];
  const details = extra ? `${quantity} · ${extra.count * packs} ${extra.unit}` : quantity;
  const title = `${deal.name} · ${quantity}`;
  const label = `${packs} ${orderUnit(deal)}`;
  const perPack = Math.round(total / packs);
  return { packs, regular, total, perPack, discount, quantity, details, title, label };
}

export function offerText(deal: Deal) {
  const offer = getOffer(deal);
  if (offer.packs === maxPacks) return `${offer.label} ב־5% הנחה. דיל בכמות קבועה.`;
  const maximum = getOffer(deal, maxPacks).discount;
  return `${offer.label} ב־${offer.discount}% הנחה. ${deal.count === 1 ? "כל יחידה נוספת מוסיפה" : "כל מארז נוסף מוסיף"} 5% הנחה עד ${maximum}%.`;
}

export function currentOffer(deal: Deal, price: number | undefined, selected?: number) {
  const current = { ...deal, packAgorot: price ?? deal.packAgorot };
  const minimum = minimumQuantity(current);
  const offer = getOffer(current, Math.max(minimum, selected ?? minimum));
  return { offer, minimum, current };
}

export function getDealChat(deal: Deal, offer: ReturnType<typeof getOffer>, available: boolean) {
  const item = `${deal.name} (מק״ט ${deal.id})`;
  const message = available
    ? `שלום וואשופ, שילמתי על ${offer.label} של ${item}.\n${deal.count > 1 ? `סה״כ ${offer.details}.\n` : ""}הנחה ${offer.discount}% · מחיר סופי ${money(offer.total)} כולל מע״מ ומשלוח חינם.\nמצרף/ת אישור תשלום.\nשם מלא: \nעיר: \nרחוב ומספר בית: \nדירה וקומה (אם יש): \nהערות למשלוח: `
    : `שלום וואשופ, אשמח לברר זמינות ל־${offer.label} של ${item}.`;
  return createChatUrl(dealPhone, message);
}

export function getBulkChat(deal: Deal) {
  return createChatUrl(dealPhone, `שלום וואשופ, אשמח לברר מחיר וזמינות להזמנה גדולה של ${deal.name} (מק״ט ${deal.id}).\nכמות ${orderUnit(deal)} מבוקשת: `);
}
