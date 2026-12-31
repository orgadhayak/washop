import media from "@/data/deal-media.json";
import photos from "@/data/deal-photos.json";
import type { Deal } from "@/lib/deals";

const entries: Record<string, { image: string; headline: string; copy: string }> = media;
const productPhotos: Record<string, string> = photos;

export function dealStory(deal: Deal) {
  const story = entries[deal.id];
  const image = story?.image ?? deal.image;
  const photo = productPhotos[deal.id];
  const headline = story?.headline ?? (deal.packAgorot < 200 ? "עשירייה משתלמת" : "שלישייה במחיר מיוחד");
  const copy = story?.copy ?? "";
  return {
    headline,
    copy,
    src: photo ? `/brand/products/${photo}.webp` : image ? `/brand/deal-${image}.webp` : null,
    alt: photo ? deal.name : `המחשה של ${deal.name}`,
    caption: photo ? "צילום המוצר · טופמד" : "תמונה להמחשה",
  };
}
