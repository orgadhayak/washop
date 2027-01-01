"use client";

import { Mascot } from "@/components/Mascot";
import { HomeLogoLink } from "@/components/HomeLogoLink";
import { siteConfig } from "@/lib/site";

import { createChatUrl } from "@/lib/whatsapp";
import { TrackedActionLink } from "@/components/TrackedActionLink";

export function Logo({ english = false }: { english?: boolean }) {
  return (
    <div
      dir="ltr"
      className="brand-logo inline-flex items-center gap-2.5 text-lg font-black tracking-normal text-zinc-950 sm:gap-3 sm:text-2xl"
    >
      <TrackedActionLink href={createChatUrl(siteConfig.whatsappIntlPhone, english ? "Hello WaShop, I have a question." : siteConfig.whatsappIntroMessage)}
        target="_blank" rel="noopener noreferrer" external eventName="contact_submit" eventProperties={{ method: "whatsapp", source: "header_mascot" }}
        className="brand-story" aria-label={english ? "Message WaShop on WhatsApp" : "שליחת הודעה לצוות וואשופ בוואטסאפ"}>
      <Mascot pose="nod"
        src={siteConfig.brandSymbol}
        alt=""
        width={64}
        height={64}
        className="brand-symbol size-12 sm:size-16"
        aria-hidden="true"
        priority
      />
      </TrackedActionLink>
      <HomeLogoLink aria-label={english ? "WaShop homepage" : "וואשופ – לעמוד הבית"} dir="ltr" className="brand-wordmark inline-flex items-baseline">
        <span className="text-[#1E1B4B]">wa</span><span className="text-[#00A86B]">shop</span><span className="text-xs font-bold text-[#2f2f32] sm:text-base">.co.il</span>
      </HomeLogoLink>
    </div>
  );
}
