import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { dealCategories } from "@/lib/dealCategories";
import { dealStory } from "@/lib/dealImages";
import type { Deal } from "@/lib/deals";

export function DealCategoryLinks({ order, current }: { order: Deal[]; current?: string }) {
  const picks = new Map<string, Deal>();
  for (const deal of order) {
    if (deal.category !== current && !picks.has(deal.category) && dealStory(deal).src) {
      picks.set(deal.category, deal);
    }
  }
  const categories = Array.from(picks.keys()).slice(0, 6);
  return (
    <nav id="deal-categories" aria-label="קטגוריות דילים" className="mt-8 scroll-mt-36">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-black">{current ? "קופצים לעוד דילים" : "גלו את הקטגוריות שלנו"}</h2>
        <Link href="/deals#all-categories" className="font-bold text-emerald-800 underline underline-offset-4">לכל הקטגוריות</Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {categories.map((name) => {
          const category = dealCategories.find((item) => item.name === name)!;
          const src = dealStory(picks.get(name)!).src!;
          return (
            <Link key={name} href={category.url} prefetch={false} className="deal-category-tile group flex flex-col rounded-2xl p-4">
              <Image src={src} alt="" width={100} height={100} className="mx-auto mb-3 size-20 rounded-xl object-contain transition group-hover:scale-105" />
              <h3 className="font-black text-foreground">{name}</h3>
              <p className="mb-3 mt-1 text-sm font-medium">{category.headline}</p>
              <span className="mt-auto flex items-center justify-between gap-2 text-sm font-bold text-violet-800">
                {category.deals.length} דילים <ArrowLeft className="size-4" aria-hidden="true" />
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
