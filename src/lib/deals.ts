import catalog from "@/data/deals.json";
import { createChatUrl } from "@/lib/whatsapp";

import { dealPhone } from "@/lib/site";
export { dealPhone };
export const deals = catalog;
export type Deal = (typeof deals)[number];
export const money = (agorot: number) => `₪${(agorot / 100).toFixed(2)}`;
export const minPacks = 2;
export const maxPacks = 10;
export const discountPerPack = 5;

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

export function getOffer(deal: Deal, packs = minPacks) {
  if (!Number.isInteger(packs) || packs < minPacks || packs > maxPacks) {
    throw new RangeError("Invalid pack count");
  }
  const regular = deal.packAgorot * packs;
  const discount = packs * discountPerPack;
  const total = Math.round(regular * (100 - discount) / 100);
  const quantity = `${(deal.count || 1) * packs} ${deal.unit}`;
  const extra = contents[deal.id];
  const details = extra ? `${quantity} · ${extra.count * packs} ${extra.unit}` : quantity;
  const title = `${deal.name} · ${quantity}`;
  const perPack = Math.round(total / packs);
  return { packs, regular, total, perPack, discount, quantity, details, title };
}

export function getDealChat(deal: Deal, offer: ReturnType<typeof getOffer>, available: boolean) {
  const item = `${deal.name} (מק״ט ${deal.id})`;
  const message = available
    ? `שלום וואשופ, שילמתי על ${offer.packs} מארזים של ${item}.\nסה״כ ${offer.details}.\nהנחה ${offer.discount}% · מחיר סופי ${money(offer.total)} כולל מע״מ ומשלוח חינם.\nמצרף/ת אישור תשלום.\nשם מלא: \nעיר: \nרחוב ומספר בית: \nדירה וקומה (אם יש): \nהערות למשלוח: `
    : `שלום וואשופ, אשמח לברר זמינות ל־${offer.packs} מארזים של ${item}.`;
  return createChatUrl(dealPhone, message);
}

export function getBulkChat(deal: Deal) {
  return createChatUrl(dealPhone, `שלום וואשופ, אשמח לברר מחיר וזמינות להזמנה גדולה של ${deal.name} (מק״ט ${deal.id}).\nכמות מארזים מבוקשת: `);
}
