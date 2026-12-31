import media from "@/data/deal-media.json";
import type { Deal } from "@/lib/deals";

const entries: Record<string, { image: string; headline: string; copy: string }> = media;

export function dealStory(deal: Deal) {
  const story = entries[deal.id];
  const image = story?.image ?? deal.image;
  const headline = story?.headline ?? (deal.packAgorot < 200 ? "עשירייה משתלמת" : "שלישייה במחיר מיוחד");
  const copy = story?.copy ?? "";
  return {
    headline,
    copy,
    src: image ? `/brand/deal-${image}.webp` : null,
    alt: `המחשה של ${deal.name}`,
  };
}
