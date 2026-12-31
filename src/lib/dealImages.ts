import media from "@/data/deal-media.json";
import type { Deal } from "@/lib/deals";

const entries: Record<string, { image: string; headline: string; copy: string }> = media;

export function dealStory(deal: Deal) {
  const { image, headline, copy } = entries[deal.id];
  return {
    headline,
    copy,
    src: image ? `/brand/deal-${image}.webp` : null,
    alt: `המחשה של ${deal.name}`,
  };
}
