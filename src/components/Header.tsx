"use client";

import Link from "next/link";
import { Globe2, PlusCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { SiteTips } from "@/components/SiteTips";
import { Logo } from "@/components/Logo";
import { trackSafeEvent } from "@/lib/analytics";
import { mainNavigation } from "@/lib/site";

const globalNavigation = [
  { label: "Stores", href: "/global#stores" },
  { label: "How it works", href: "/global#how-it-works" },
  { label: "Apply", href: "/global#apply" },
  { label: "FAQ", href: "/global#faq" },
  { label: "Israel · עברית", href: "/" },
];

const englishArticleRoutes = [
  "/blog/washop-global-whatsapp-store-directory",
  "/blog/whatsapp-store-discovery-index-for-quality-sellers",
];

export function Header() {
  const pathname = usePathname();
  const isGlobal = pathname === "/global" || englishArticleRoutes.includes(pathname);
  const navigation = isGlobal ? globalNavigation : mainNavigation;
  const actionHref = isGlobal ? "/global#apply" : "/add-store";
  const actionLabel = isGlobal ? "List your store" : "צרפו את החנות שלכם";

  const currentPage = pathname.startsWith("/deals/") ? "/deals" : pathname;

  return (
    <>
    <header
      className="sticky top-0 z-40 bg-white"
      dir={isGlobal ? "ltr" : "rtl"}
      lang={isGlobal ? "en" : "he"}
    >
      <div className="mx-auto flex w-full max-w-[1600px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <Logo english={isGlobal} />
        <nav
          className="hidden items-center gap-1 whitespace-nowrap text-sm font-semibold text-zinc-700 2xl:flex"
          aria-label={isGlobal ? "Primary navigation" : "ניווט ראשי"}
        >
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href} aria-current={item.href === currentPage ? "page" : undefined}
              onClick={() => {
                if (item.href === "/global" || (isGlobal && item.href === "/")) {
                  trackSafeEvent("language_or_global_switch", {
                    destination: item.href === "/" ? "israel" : "global",
                    source: "header_desktop",
                  });
                }
              }}
              className="rounded-full px-2.5 py-2 transition hover:bg-emerald-50 hover:text-emerald-700"
            >
              {item.href === "/global" && <Globe2 aria-hidden="true" className="me-1 inline size-4" />}
              {item.href === "/global" ? <span lang="en" dir="ltr">{item.label}</span> : item.label}
            </Link>
          ))}
        </nav>
        <Link
          href={actionHref}
          onClick={() =>
            trackSafeEvent("seller_cta_click", {
              destination: actionHref,
              source: "header",
              locale: isGlobal ? "en" : "he",
            })
          }
          className="inline-flex h-11 shrink-0 items-center whitespace-nowrap justify-center gap-2 rounded-full bg-emerald-600 px-4 text-sm font-bold text-white shadow-sm shadow-emerald-700/20 transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
        >
          {isGlobal ? (
            <Globe2 className="size-4" aria-hidden="true" />
          ) : (
            <PlusCircle className="size-4" aria-hidden="true" />
          )}
          {actionLabel}
        </Link>
      </div>
      <nav
          className="green-scrollbar flex gap-1 overflow-x-auto border-t border-emerald-950/5 px-4 py-2 text-sm font-semibold text-zinc-700 2xl:hidden"
        aria-label={isGlobal ? "Secondary navigation" : "ניווט משני"}
      >
        {navigation.map((item) => (
          <Link
            key={item.href}
            href={item.href} aria-current={item.href === currentPage ? "page" : undefined}
            onClick={() => {
              if (item.href === "/global" || (isGlobal && item.href === "/")) {
                trackSafeEvent("language_or_global_switch", {
                  destination: item.href === "/" ? "israel" : "global",
                  source: "header_mobile",
                });
              }
            }}
            className="shrink-0 rounded-full px-3 py-2 transition hover:bg-emerald-50 hover:text-emerald-700"
          >
            {item.href === "/global" && <Globe2 aria-hidden="true" className="me-1 inline size-4" />}
            {item.href === "/global" ? <span lang="en" dir="ltr">{item.label}</span> : item.label}
          </Link>
        ))}
      </nav>
    </header>
    <SiteTips english={isGlobal} deals={pathname === "/" || pathname.startsWith("/deals")} />
    </>
  );
}
