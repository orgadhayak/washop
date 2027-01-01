import { deals, dealPath, getOffer, minimumQuantity } from "@/lib/deals";
import { dealStory } from "@/lib/dealImages";
import { siteConfig } from "@/lib/site";
import { getDealQuote } from "@/lib/topmed";

export const maxDuration = 30;

// Product identifiers are included only when they are verified for that item.
const identifiers: Record<string, { brand?: string; gtin?: string; mpn?: string }> = {
  "5713795265244": { brand: "BIBS", gtin: "5713795265244", mpn: "5012216" },
  "5713795265220": { brand: "BIBS", gtin: "5713795265220", mpn: "5012231" },
  "5713795265237": { brand: "BIBS", gtin: "5713795265237", mpn: "5012244" },
  "23294": { brand: "BIBS" },
  "23295": { brand: "BIBS", mpn: "9401110" },
  "23297": { brand: "BIBS" },
  "1439": { brand: "SWEETIE" },
  "8931": { brand: "SWEETIE", mpn: "BD45078" },
  "1431": { brand: "SWEETIE", mpn: "BD-19091" },
  "1936": { brand: "TITANIA" },
  "96411": { brand: "תפוח" },
  "96412": { brand: "תפוח" },
};

const knownBrands: Array<[string, string]> = [
  ["BIBS", "BIBS"],
  ["SWEETIE", "SWEETIE"],
  ["TITANIA", "TITANIA"],
  ["תפוח", "תפוח"],
  ["ג׳ייד", "JADE"],
  ["JADE", "JADE"],
  ["MACKS", "MACKS"],
  ["WISDOM", "WISDOM"],
  ["GATORADE", "GATORADE"],
  ["PALMERS", "PALMER'S"],
  ["פלמרס", "PALMER'S"],
  ["TOP MED", "TOPMED"],
  ["TOPMED", "TOPMED"],
  ["טופמד", "TOPMED"],
];

const columns = [
  "id", "title", "description", "link", "image_link", "availability", "price", "condition",
  "brand", "gtin", "mpn", "identifier_exists", "multipack", "shipping", "product_type", "excluded_destination",
];

function validGtin(value: string) {
  if (!/^(?:\d{8}|\d{12,14})$/.test(value)) return false;
  const digits = value.slice(0, -1).split("").reverse();
  const check = digits.reduce((sum, digit, index) => sum + Number(digit) * (index % 2 === 0 ? 3 : 1), 0);
  return (10 - check % 10) % 10 === Number(value.at(-1));
}

function clean(value: string) {
  return value.replace(/[\t\r\n]+/g, " ").trim();
}

function offerBrand(id: string, name: string) {
  if (identifiers[id]?.brand) return identifiers[id].brand;
  const lowered = name.toLocaleLowerCase("he");
  return knownBrands.find(([signal]) => lowered.includes(signal.toLocaleLowerCase("he")))?.[1];
}

const products = deals.filter((deal) => deal.available && dealStory(deal).src?.startsWith("/brand/products/"));

async function productRow(deal: (typeof products)[number]) {
  const image = dealStory(deal).src;
  if (!image?.startsWith("/brand/products/")) throw new Error("Missing verified product image");

  const quote = await getDealQuote(deal);
  if (!quote) throw new Error("Live price or stock could not be verified");

  const current = { ...deal, packAgorot: quote.packAgorot };
  const packs = minimumQuantity(current);
  const offer = getOffer(current, packs);
  const brand = offerBrand(deal.id, deal.name) ?? "";
  const identifiersForProduct = identifiers[deal.id];
  const gtin = identifiersForProduct?.gtin ?? (validGtin(deal.id) ? deal.id : "");
  const mpn = identifiersForProduct?.mpn ?? "";
  const identifierExists = gtin || mpn || brand ? "yes" : "no";

  return [
    `washop-${deal.id}`, clean(offer.title),
    clean(`${deal.name}. הדיל כולל ${offer.details}. מחיר סופי כולל מע״מ ומשלוח חינם.`),
    siteConfig.domain + dealPath(deal, packs), siteConfig.domain + image,
    quote.available && quote.stock >= packs ? "in_stock" : "out_of_stock",
    `${(offer.total / 100).toFixed(2)} ILS`, "new", brand, gtin, mpn, identifierExists, String(packs),
    "IL:::0.00 ILS", clean(deal.category), "Shopping_ads",
  ].join("\t");
}

export async function GET() {
  if (new Set(products.map((deal) => deal.id)).size !== products.length) {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const rows: string[] = [];
  try {
    for (let index = 0; index < products.length; index += 40) {
      const batch = await Promise.all(products.slice(index, index + 40).map(productRow));
      rows.push(...batch);
    }
  } catch {
    return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  if (!rows.length) return new Response(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  return new Response([columns.join("\t"), ...rows, ""].join("\n"), {
    headers: {
      "Content-Type": "text/tab-separated-values; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=300",
      "X-Robots-Tag": "noindex",
    },
  });
}
