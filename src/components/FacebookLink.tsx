import { siteConfig } from "@/lib/site";

export function FacebookLink({ english = false }: { english?: boolean }) {
  return (
    <a
      href={siteConfig.facebook}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#0866ff] px-5 font-bold text-white transition hover:bg-[#064fbf] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
    >
      <span aria-hidden="true" className="grid size-5 place-items-center rounded-full bg-white text-lg font-black leading-none text-[#0866ff]">f</span>
      {english ? "Follow us on Facebook" : "עקבו אחרינו בפייסבוק"}
    </a>
  );
}
