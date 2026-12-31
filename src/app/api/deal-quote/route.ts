import { canOrderDirectly, deals, maxPacks, minimumQuantity } from "@/lib/deals";
import { readTopmed } from "@/lib/topmed";

const catalog = new Map(deals.map((deal) => [deal.id, deal]));

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("id") ?? "";
  const deal = catalog.get(id);
  if (!deal) return new Response(null, { status: 404 });
  const fresh = params.get("fresh") === "1";
  const quote = await readTopmed(id);
  if (!quote) {
    return Response.json(null, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
  const minimum = minimumQuantity({ ...deal, packAgorot: quote.packAgorot });
  const available = quote.available && quote.stock >= minimum && canOrderDirectly(deal);
  return Response.json(
    { ...quote, available, stock: available ? Math.min(maxPacks, quote.stock) : 0 },
    { headers: { "Cache-Control": fresh ? "no-store" : "public, max-age=0, s-maxage=120" } },
  );
}
