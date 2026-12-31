import catalog from "@/data/deals.json";
import { createChatUrl } from "@/lib/whatsapp";

import { dealPhone } from "@/lib/site";
export { dealPhone };
export const deals = catalog;
export type Deal = (typeof deals)[number];
export const money = (agorot: number) => `₪${(agorot / 100).toFixed(2)}`;

// These deals had only one pack at import time. A fresh stock check can release them.
export function canOrderDirectly(deal: Deal) {
  return deal.available || ["96327", "5713795273393", "23188", "23101"].includes(deal.id);
}

export function getOffer(deal: Deal) {
  const regular = deal.packAgorot * 2;
  const total = Math.round(regular * 9 / 10);
  const quantity = deal.count ? `${deal.count * 2} ${deal.unit}` : `2 ${deal.unit}`;
  const title = `${deal.name} · ${quantity}`;
  const message = deal.available
    ? `שלום וואשופ, שילמתי על ${title} (מק״ט ${deal.id}), שני מארזים במחיר סופי ${money(total)} כולל מע״מ ומשלוח. מצרף/ת אישור תשלום.\nשם מלא: \nעיר: \nרחוב ומספר בית: \nדירה וקומה (אם יש): \nהערות למשלוח: `
    : `שלום וואשופ, אשמח לברר זמינות לשני מארזים של ${deal.name} (מק״ט ${deal.id}).`;
  return { regular, total, quantity, title, chat: createChatUrl(dealPhone, message) };
}
