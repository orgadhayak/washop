import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  Globe2,
  Handshake,
  MessageCircle,
  SearchCheck,
  ShieldCheck,
  Store,
} from "lucide-react";
import { GlobalStoreDirectory } from "@/components/GlobalStoreDirectory";
import { GlobalStoreForm } from "@/components/GlobalStoreForm";
import { TrackedActionLink } from "@/components/TrackedActionLink";
import { approvedGlobalShops } from "@/data/shops";
import { siteConfig } from "@/lib/site";
import { absoluteUrl } from "@/lib/utils";

const globalTitle = "WhatsApp Store Directory: Reviewed Stores by Chat | וואשופ Global";
const globalDescription =
  "Find reviewed WhatsApp stores by category and location. Business owners can apply to list their store in וואשופ Global and receive inquiries directly on WhatsApp.";

export const metadata: Metadata = {
  title: { absolute: globalTitle },
  description: globalDescription,
  alternates: {
    canonical: "/global",
    languages: {
      en: "/global",
      he: "/",
      "x-default": "/",
    },
  },
  openGraph: {
    siteName: siteConfig.name,
    title: globalTitle,
    description: globalDescription,
    url: "/global",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "וואשופ Global",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: globalTitle,
    description: globalDescription,
    images: [siteConfig.ogImage],
  },
};

const howItWorks = [
  {
    title: "Discover reviewed stores",
    text: "Use the directory to find stores by name, category, city or product. Pending stores are not shown.",
    icon: SearchCheck,
  },
  {
    title: "Open the catalog",
    text: "Each store card links to the seller catalog or chat channel so you can see what is available.",
    icon: Store,
  },
  {
    title: "Talk directly with the seller",
    text: "Ask about products, availability, delivery, payment, returns and service before paying.",
    icon: MessageCircle,
  },
];

const sellerBenefits = [
  "A clean English gateway for discovery beyond the Hebrew site.",
  "Visibility for real stores that are reviewed manually before publication.",
  "Direct customer conversations without וואשופ becoming a checkout middleman.",
  "A practical application flow for Israeli and international sellers.",
];

const faqItems = [
  {
    question: "How do I submit my business to וואשופ?",
    answer:
      "Use the seller application on this page. Provide your store name, country, WhatsApp number, a short description and contact details, then confirm the review conditions. וואשופ reviews submissions manually before deciding whether to publish a listing.",
  },
  {
    question: "Do I need a website or WhatsApp catalog to apply?",
    answer:
      "A website and WhatsApp catalog link are optional in the application. You do need a WhatsApp number and a clear description of your business. Add catalog or website links if you have them to help us review your submission.",
  },
  {
    question: "Is וואשופ a marketplace?",
    answer:
      "No. וואשופ is a directory and discovery platform. We help customers discover stores and contact sellers directly.",
  },
  {
    question: "Does every store ship worldwide?",
    answer:
      "No. Global visibility does not mean worldwide shipping. Buyers must confirm delivery destinations directly with the seller.",
  },
  {
    question: "Does וואשופ process payments?",
    answer:
      "No. Product availability, payment, delivery, returns and customer service are agreed directly between the buyer and seller.",
  },
  {
    question: "Can any store join?",
    answer:
      "No. Submission does not guarantee approval. וואשופ reviews stores manually and may decline or remove stores that do not fit the standard.",
  },
  {
    question: "How do I find a WhatsApp catalog for a store?",
    answer:
      "Search the directory by store name, product, category or location. Use Open catalog on the matching store card to view the seller's catalog, or Chat with store to ask a question. Confirm the item and current availability with that seller.",
  },
  {
    question: "Can I contact the stores in English?",
    answer:
      "Check the languages listed on the store card and ask the seller before placing an order. The English directory helps you discover stores, but does not guarantee English-speaking service or an English catalog.",
  },
];

export default function GlobalPage() {
  const globalStoreListId = absoluteUrl("/global#approved-stores");
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "וואשופ Global",
      url: absoluteUrl("/global"),
      inLanguage: "en",
      description: globalDescription,
      mainEntity: { "@id": globalStoreListId },
      isPartOf: {
        "@type": "WebSite",
        name: siteConfig.name,
        url: siteConfig.domain,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": globalStoreListId,
      name: "וואשופ Global approved stores",
      itemListElement: approvedGlobalShops.map((shop, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(`/shop/${shop.slug}`),
        name: shop.nameEn ?? shop.name,
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "וואשופ",
          item: siteConfig.domain,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Global WhatsApp Store Directory",
          item: absoluteUrl("/global"),
        },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    },
  ];

  return (
    <div dir="ltr" lang="en" className="bg-white text-zinc-950">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="border-b border-emerald-950/10 bg-white">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div>
            <TrackedActionLink
              href="/"
              eventName="language_or_global_switch"
              eventProperties={{ destination: "israel", source: "global_hero", locale: "en" }}
              className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-black text-emerald-800 transition hover:bg-emerald-100"
            >
              <Globe2 className="size-4" aria-hidden="true" />
              Israel · עברית
            </TrackedActionLink>
            <p className="mt-6 text-sm font-black text-emerald-700">
              <Globe2 className="me-2 inline size-5" aria-hidden="true" />
              <span lang="he" dir="rtl">וואשופ</span> Global
            </p>
            <h1 className="mt-2 max-w-3xl text-4xl font-black leading-tight text-zinc-950 sm:text-6xl">
              Discover reviewed WhatsApp stores and shop by chat
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-9 text-zinc-600 sm:text-xl">
              Browse independent WhatsApp stores by category and location, open
              their catalogs and connect directly with the seller. וואשופ helps
              customers discover stores from Israel and around the world without
              adding a marketplace middleman.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <TrackedActionLink
                href="#apply"
                eventName="seller_cta_click"
                eventProperties={{ destination: "/global#apply", source: "global_hero", locale: "en" }}
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-emerald-600 px-6 text-base font-black text-white shadow-lg shadow-emerald-700/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
              >
                Submit your business
              </TrackedActionLink>
              <a
                href="#stores"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-emerald-200 bg-white px-6 text-base font-black text-emerald-700 transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
              >
                Browse reviewed WhatsApp stores
              </a>
            </div>
            <p className="mt-4 text-sm leading-7 text-zinc-600">
              Run a business on WhatsApp? Apply for a reviewed listing so customers
              can discover your business and contact you directly.
            </p>
            <TrackedActionLink
              href="/add-store"
              eventName="seller_cta_click"
              eventProperties={{ destination: "/add-store", source: "global_hero_hebrew", locale: "he" }}
              lang="he"
              dir="rtl"
              className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-emerald-800 underline underline-offset-4"
            >
              בעלי עסק בישראל? להגשת העסק בעברית
            </TrackedActionLink>
          </div>

          <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm shadow-emerald-950/5">
            <div className="rounded-xl bg-emerald-700 p-5 text-white">
              <ShieldCheck className="size-8 text-emerald-100" aria-hidden="true" />
              <h2 className="mt-4 text-2xl font-black">We’re here to stay</h2>
              <p className="mt-4 text-base leading-8 text-emerald-50">
                We are building וואשופ for the long term. We do not rush to fill
                the directory. Every seller is reviewed carefully so customers can
                discover better stores with greater confidence.
              </p>
            </div>
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm font-bold leading-7 text-amber-950">
              Global visibility does not mean that every store offers worldwide
              shipping. Product availability, delivery destinations, payment,
              returns and customer service are agreed directly between the buyer
              and the seller.
            </div>
          </div>
        </div>
      </section>

      <GlobalStoreDirectory />

      <section aria-labelledby="catalog-shopping-heading" className="border-b border-emerald-950/10 bg-emerald-50/50 py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-black text-emerald-700">Before your first message</p>
          <h2 id="catalog-shopping-heading" className="mt-2 text-3xl font-black leading-tight text-zinc-950">
            From a WhatsApp catalog to a clear order
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-emerald-200 bg-white p-6">
              <h3 className="text-xl font-black">Choose the exact item or service</h3>
              <p className="mt-3 leading-8 text-zinc-700">
                Use the category and location filters above, then open a store&apos;s
                catalog. Note the product name, size, quantity or service you need.
                For a personalized gift, include the occasion and required date;
                for a digital service, describe the task you want to complete.
                A specific request helps the seller check whether they can help.
              </p>
              <p className="mt-3 leading-8 text-zinc-700">
                Store profiles may be in Hebrew. Check the language information on
                each card, and ask whether the seller can assist in your preferred
                language. If the item is unclear, request a current photo or a
                written description before confirming an order.
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-white p-6">
              <h3 className="text-xl font-black">A message you can adapt</h3>
              <blockquote className="mt-3 border-l-4 border-emerald-300 pl-4 leading-8 text-zinc-700">
                Hello, I found your store on וואשופ. I am interested in [item or
                service] in [size, option or quantity]. Is it available? Can you
                confirm the total price, delivery to [city and country], expected
                timing and how to place the order? Can we communicate in English?
              </blockquote>
              <p className="mt-3 leading-8 text-zinc-700">
                Replace the brackets with your details. Before payment, ask for a
                written summary of the selected items, delivery charge, agreed
                timing and return terms. For a service, confirm the scope and what
                will be delivered. Keep the seller&apos;s confirmation in the same
                conversation so you can refer to it later.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="bg-white py-12 sm:py-16">
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-sm font-black text-emerald-700">How it works</p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-zinc-950 sm:text-4xl">
              Discovery first, transaction directly with the seller
            </h2>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {howItWorks.map(({ title, text, icon: Icon }) => (
              <div
                key={title}
                className="rounded-xl border border-emerald-950/10 bg-white p-5 shadow-sm"
              >
                <span className="grid size-11 place-items-center rounded-lg bg-emerald-50 text-emerald-700">
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-xl font-black text-zinc-950">{title}</h3>
                <p className="mt-3 leading-7 text-zinc-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-16">
        <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[0.95fr_1.05fr] lg:px-8">
          <div className="rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
            <BadgeCheck className="size-8 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-black text-zinc-950">
              Manual review and trust
            </h2>
            <p className="mt-4 text-base leading-8 text-zinc-600">
              וואשופ is independent and is not officially affiliated with
              WhatsApp or Meta. We review stores before publication, but we do
              not guarantee a transaction outcome, product quality, delivery or
              service. Buyers must confirm details directly with sellers.
            </p>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
            <Handshake className="size-8 text-emerald-600" aria-hidden="true" />
            <h2 className="mt-4 text-2xl font-black text-zinc-950">
              Seller benefits
            </h2>
            <ul className="mt-4 space-y-3 text-base leading-8 text-zinc-700">
              {sellerBenefits.map((item) => (
                <li key={item} className="flex gap-3">
                  <span className="mt-3 size-2 shrink-0 rounded-full bg-emerald-500" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="bg-white py-12 sm:py-16">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <p className="text-sm font-black text-emerald-700">Join וואשופ</p>
            <h2 className="mt-2 text-3xl font-black leading-tight text-zinc-950">
              Submit your business for review
            </h2>
            <p className="mt-4 text-base leading-8 text-zinc-600">
              Tell us what your business offers, where it operates and how
              customers can reach you on WhatsApp. A catalog or website link is
              optional. After you submit, the וואשופ team reviews the details
              before deciding whether to publish your listing.
            </p>
            <p className="mt-4 text-base leading-8 text-zinc-600">
              Submission does not guarantee approval or placement. וואשופ may
              approve, decline, edit or remove a listing at any time. Sellers
              must provide accurate information and make shipping, payment,
              returns and service terms clear to customers.
            </p>
            <Link
              href="/seller-rules"
              className="mt-5 inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-200 bg-white px-5 text-sm font-black text-emerald-700 transition hover:bg-emerald-50"
            >
              Read the Hebrew seller standards
            </Link>
          </div>
          <div>
            <GlobalStoreForm />
            <Link href="/add-store" lang="he" dir="rtl" className="mt-3 inline-block text-sm font-bold text-emerald-800 underline underline-offset-4">להצטרפות עסק לאינדקס הישראלי בעברית</Link>
          </div>
        </div>
      </section>

      <section id="faq" className="py-12 sm:py-16">
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-black text-emerald-700">FAQ</p>
          <h2 className="mt-2 text-3xl font-black leading-tight text-zinc-950">
            Clear boundaries before shopping or applying
          </h2>
          <div className="mt-8 grid gap-4">
            {faqItems.map((item) => (
              <div
                key={item.question}
                className="rounded-xl border border-emerald-950/10 bg-white p-5 shadow-sm"
              >
                <h3 className="text-xl font-black text-zinc-950">{item.question}</h3>
                <p className="mt-3 leading-7 text-zinc-600">{item.answer}</p>
              </div>
            ))}
          </div>
          <div className="mt-8 rounded-xl border border-emerald-200 bg-emerald-50 p-6">
            <h3 className="text-2xl font-black text-zinc-950">
              Learn more about וואשופ Global
            </h3>
            <p className="mt-3 max-w-3xl leading-8 text-zinc-700">
              Explore how chat-based store discovery works and how suitable sellers
              can build a clearer presence on the open web.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/blog/washop-global-whatsapp-store-directory"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-emerald-600 px-5 text-sm font-black text-white transition hover:bg-emerald-700"
              >
                Read about וואשופ Global
              </Link>
              <Link
                href="/blog/whatsapp-store-discovery-index-for-quality-sellers"
                className="inline-flex min-h-11 items-center justify-center rounded-full border border-emerald-300 bg-white px-5 text-sm font-black text-emerald-800 transition hover:bg-emerald-100"
              >
                Learn about store discovery
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
