"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { TrackedActionLink } from "@/components/TrackedActionLink";
import { siteConfig } from "@/lib/site";
import { createChatUrl } from "@/lib/whatsapp";

export function FloatingWhatsAppButton() {
  const pathname = usePathname();
  const isDeal = pathname === "/" || pathname === "/deals" || pathname.startsWith("/deals/");
  const english = pathname === "/global" || ["/blog/washop-global-whatsapp-store-directory", "/blog/whatsapp-store-discovery-index-for-quality-sellers"].includes(pathname);
  const productId = pathname.match(/^\/deals\/(\d+)$/)?.[1];
  return (
    <TrackedActionLink
      href={createChatUrl(
        siteConfig.whatsappIntlPhone,
        productId ? `שלום וואשופ, יש לי שאלה על הדיל ${siteConfig.domain}/deals/${productId}` : english ? "Hello WaShop, I have a question." : isDeal ? "שלום, יש לי שאלה על הדילים של וואשופ." : siteConfig.whatsappIntroMessage,
      )}
      target="_blank"
      rel="noreferrer"
      external
      eventName="contact_submit"
      eventProperties={{ method: "whatsapp", source: "floating_button" }}
      aria-label={english ? "Message WaShop on WhatsApp" : isDeal ? "שיחה עם צוות הדילים בוואטסאפ" : "פתיחת שיחה עם וואשופ בוואטסאפ"}
      className="washop-whatsapp fixed bottom-3 right-3 z-50 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-700 px-3 text-white shadow-lg shadow-emerald-900/25 transition hover:-translate-y-0.5 hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 sm:bottom-5 sm:right-5 sm:min-h-14 sm:px-5"
    >
      <MessageCircle className="size-7" aria-hidden="true" />
      <span className="hidden text-sm font-black sm:inline">{english ? "WhatsApp" : "וואטסאפ"}</span>
    </TrackedActionLink>
  );
}
