import { canOrderDirectly, maxPacks, minimumQuantity, type Deal } from "@/lib/deals";

export type Quote = {
  packAgorot: number;
  stock: number;
  available: boolean;
  imageUrl?: string | null;
  checkedAt: number;
};

// Only use the selected product's purchase box. Related items have their own prices and stock.
export function parseTopmed(html: string, id: string): Quote | null {
  const code = html.match(/<span\s+id="product-page-barcode"[^>]*>\s*([^<]+)</i)?.[1].trim();
  const price = html.match(/<div\s+class="single-price"[^>]*>\s*<span\s+class="price"[^>]*>\s*(\d+(?:\.\d{1,2})?)\s*₪\s*<\/span>/i)?.[1];
  const purchase = html.match(/<div\s+id="product-purchase"[^>]*>([\s\S]*?)<button\s+class="add-to-cart-button\b/i)?.[1];
  const input = purchase?.match(/<input\b[^>]*\bid="product-quantity"[^>]*>/i)?.[0];
  const stock = input?.match(/\bmax="(\d+)"/i)?.[1];
  const imageLink = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)/i)?.[1];
  if (code !== id || !price || !stock || !input || /\bdisabled\b/i.test(input)) return null;
  const packAgorot = Math.round(Number(price) * 100);
  if (!Number.isSafeInteger(packAgorot) || packAgorot < 1) return null;
  const availablePacks = Number(stock);
  if (!Number.isSafeInteger(availablePacks)) return null;
  const available = availablePacks >= 2 && !html.includes('id="product-last-unit"');
  let imageUrl: string | null = null;
  if (imageLink) {
    try {
      const parsedImage = new URL(imageLink, "https://www.topmed.co.il");
      if (parsedImage.protocol === "https:" && parsedImage.hostname === "www.topmed.co.il" && parsedImage.pathname.startsWith("/images/site/products/")) {
        imageUrl = parsedImage.href;
      }
    } catch {
      imageUrl = null;
    }
  }
  return { packAgorot, stock: available ? availablePacks : 0, available, imageUrl, checkedAt: Date.now() };
}

export async function readTopmed(id: string): Promise<Quote | null> {
  try {
    const response = await fetch(`https://www.topmed.co.il/product/${id}`, {
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(6500),
      headers: { "User-Agent": "WaShop/1.0 (+https://washop.co.il/)" },
    });
    if (!response.ok || !response.headers.get("content-type")?.includes("text/html")) return null;
    return parseTopmed(await response.text(), id);
  } catch {
    return null;
  }
}

export async function getDealQuote(deal: Deal): Promise<Quote | null> {
  const quote = await readTopmed(deal.id);
  if (!quote) return null;
  const minimum = minimumQuantity({ ...deal, packAgorot: quote.packAgorot });
  const available = quote.available && quote.stock >= minimum && canOrderDirectly(deal);
  return { ...quote, available, stock: available ? Math.min(maxPacks, quote.stock) : 0 };
}
