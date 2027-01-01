"use client";

import { Mascot } from "@/components/Mascot";
import Link from "next/link";
import { Mail, MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { FacebookLink } from "@/components/FacebookLink";
import { HomeLogoLink } from "@/components/HomeLogoLink";
import { createChatUrl } from "@/lib/whatsapp";
import { siteConfig } from "@/lib/site";

const footerLinks = [
  { label: "אודות", href: "/about" },
  { label: "צור קשר", href: "/contact" },
  { label: "פרטיות", href: "/privacy" },
  { label: "תנאי שימוש", href: "/terms" },
  { label: "החזרות וביטול הזמנה", href: "/returns" },
  { label: "מי יכול לפרסם?", href: "/seller-rules" },
  { label: "תוכנית שותפים", href: "/partners" },
  { label: "נגישות", href: "/accessibility" },
  { label: "בלוג", href: "/blog" },
];

const englishArticleRoutes = [
  "/blog/washop-global-whatsapp-store-directory",
  "/blog/whatsapp-store-discovery-index-for-quality-sellers",
];

type FooterProps = {
  activeCategories: Array<{ slug: string; name: string }>;
};

export function Footer({ activeCategories }: FooterProps) {
  const pathname = usePathname();
  const isDeal = pathname === "/deals" || pathname.startsWith("/deals/");
  const isGlobal = pathname === "/global" || englishArticleRoutes.includes(pathname);

  if (isGlobal) {
    return (
      <footer className="washop-footer" dir="ltr" lang="en">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
          <div className="space-y-4">
            <HomeLogoLink
              aria-label={siteConfig.name}
              className="inline-flex w-fit items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:gap-4"
            >
              <Mascot pose="hop"
                src="/brand/washop-footer-mascot.png"
                alt={siteConfig.name}
                width={224}
                height={224}
                className="footer-mascot shrink-0 object-contain"
              />
              <span
                dir="ltr"
                className="inline-flex items-baseline text-2xl font-black leading-none tracking-normal sm:text-4xl"
                style={{ unicodeBidi: "isolate" }}
              >
                <span className="text-[#232326]">wa</span>
                <span className="text-[#00bf36]">shop</span>
                <span className="text-sm font-bold text-[#2f2f32] sm:text-lg">
                  .co.il
                </span>
              </span>
            </HomeLogoLink>
            <p className="max-w-md text-sm leading-7 text-zinc-600">
              וואשופ helps customers discover carefully reviewed stores, open
              catalogs and connect directly with sellers by chat.
            </p>
            <p className="text-xs leading-6 text-zinc-500">
              וואשופ is an independent service and is not affiliated with
              WhatsApp or Meta.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-black text-zinc-950">Global links</h2>
            <div className="mt-3 grid gap-2 text-sm text-zinc-600">
              <Link href="/global#stores" className="transition hover:text-emerald-700">
                Stores
              </Link>
              <Link href="/global#apply" className="transition hover:text-emerald-700">
                Apply as a seller
              </Link>
              <Link
                href="/blog/washop-global-whatsapp-store-directory"
                className="transition hover:text-emerald-700"
              >
                וואשופ Global article
              </Link>
              <Link
                href="/blog/whatsapp-store-discovery-index-for-quality-sellers"
                className="transition hover:text-emerald-700"
              >
                Store discovery article
              </Link>
              <Link href="/" className="transition hover:text-emerald-700">
                Israel · עברית
              </Link>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-black text-zinc-950">Contact</h2>
            <div className="mt-3 space-y-3 text-sm text-zinc-600">
              <FacebookLink english />
              <a
                href={createChatUrl(
                  siteConfig.whatsappIntlPhone,
                  "Hello, I reached וואשופ Global and would like more details.",
                )}
                className="flex items-center gap-2 transition hover:text-emerald-700"
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle className="size-4" aria-hidden="true" />
                Message וואשופ
              </a>
              <a
                href={`mailto:${siteConfig.supportEmail}`}
                className="flex items-center gap-2 transition hover:text-emerald-700"
              >
                <Mail className="size-4" aria-hidden="true" />
                Email וואשופ
              </a>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  return (
    <footer className="washop-footer">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div className="space-y-4">
          <HomeLogoLink
            aria-label="וואשופ"
            className="inline-flex w-fit items-center gap-3 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 sm:gap-4"
          >
            <Mascot pose="hop"
              src="/brand/washop-footer-mascot.png"
              alt="וואשופ"
              width={224}
              height={224}
              className="footer-mascot shrink-0 object-contain"
            />
            <span
              dir="ltr"
              className="inline-flex items-baseline text-2xl font-black leading-none tracking-normal sm:text-4xl"
              style={{ unicodeBidi: "isolate" }}
            >
              <span className="text-[#232326]">wa</span>
              <span className="text-[#00bf36]">shop</span>
              <span className="text-sm font-bold text-[#2f2f32] sm:text-lg">
                .co.il
              </span>
            </span>
          </HomeLogoLink>
          <p className="max-w-md text-sm leading-7 text-zinc-600">
            דילים עם משלוח חינם וחנויות וואטסאפ ישראליות במקום אחד.
          </p>
          <p className="text-xs leading-6 text-zinc-500">{siteConfig.disclaimer}</p>
        </div>

        <div>
          <h2 className="text-sm font-black text-zinc-950">קטגוריות</h2>
          <div className="mt-3 grid grid-cols-1 gap-2 text-sm text-zinc-600 sm:grid-cols-2 lg:grid-cols-1">
            {activeCategories.map((category) => (
              <Link
                key={category.slug}
                href={`/category/${category.slug}`}
                className="transition hover:text-emerald-700"
              >
                {category.name}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-black text-zinc-950">שירות והזמנות</h2>
          <div className="mt-3 space-y-3 text-sm text-zinc-600">
            <FacebookLink />
            <a
              href={createChatUrl(
                siteConfig.whatsappIntlPhone,
                isDeal ? "שלום, יש לי שאלה על הדילים של וואשופ." : siteConfig.whatsappIntroMessage,
              )}
              className="flex items-center gap-2 transition hover:text-emerald-700"
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle className="size-4" aria-hidden="true" />
              וואטסאפ <bdi>{siteConfig.whatsappIntlPhone}</bdi>
            </a>
            <a
              href={`mailto:${siteConfig.supportEmail}`}
              className="flex items-center gap-2 transition hover:text-emerald-700"
            >
              <Mail className="size-4" aria-hidden="true" />
              שליחת מייל לוואשופ
            </a>
            <nav aria-label="קישורים נוספים" className="footer-links">
              <Link href="/deals">כל הדילים</Link>
              <Link href="/add-store">הוספת עסק</Link>
              {footerLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="transition hover:text-emerald-700"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </div>
    </footer>
  );
}
