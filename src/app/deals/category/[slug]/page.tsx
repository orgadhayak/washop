import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { DealCatalog } from "@/components/DealCatalog";
import { dealCategories } from "@/lib/dealCategories";
import { getOffer } from "@/lib/deals";
import { siteConfig } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return dealCategories.map(({ slug }) => ({ slug }));
}

async function categoryFor(params: Props["params"]) {
  const { slug } = await params;
  const category = dealCategories.find((item) => item.slug === slug);
  if (!category) notFound();
  return category;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await categoryFor(params);
  const title = `דילים על ${category.name} | וואשופ ישראל`;
  const description = `${category.intro} גלו ${category.deals.length} דילים, בחרו כמות ובדקו מחיר סופי כולל מע״מ ומשלוח חינם.`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: category.url },
    openGraph: { title, description, url: category.url, siteName: siteConfig.name, images: [siteConfig.ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [siteConfig.ogImage] },
  };
}

export default async function DealCategoryPage({ params }: Props) {
  const category = await categoryFor(params);
  return (
    <>
      <DealCatalog key={category.slug} full categoryName={category.name} />
      <nav className="mx-auto max-w-7xl px-4 py-8" aria-label="רשימת המוצרים">
        <details className="rounded-xl border border-emerald-200 bg-white p-5">
          <summary className="cursor-pointer text-lg font-bold text-emerald-800">כל {category.deals.length} הדילים בקטגוריית {category.name}</summary>
          <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {category.deals.map((deal) => (
              <li key={deal.id}>
                <Link className="block font-bold text-emerald-800 underline underline-offset-4" prefetch={false} href={`/deals/${deal.id}`}>
                  {getOffer(deal).title}
                </Link>
              </li>
            ))}
          </ul>
        </details>
      </nav>
    </>
  );
}
