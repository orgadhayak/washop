import { Minus, Plus } from "lucide-react";
import { maxPacks, orderUnit, type Deal } from "@/lib/deals";

type Props = {
  deal: Deal;
  minimum: number;
  packs: number;
  limit: number;
  onChange: (packs: number) => void;
  compact?: boolean;
};

export function PackPicker({ deal, minimum, packs, limit, onChange, compact = false }: Props) {
  const unit = orderUnit(deal);
  const item = deal.count === 1 ? "יחידה" : "מארז";
  if (minimum === maxPacks) {
    return <p className="rounded-xl bg-background p-2 text-center font-black">{packs} {unit} · דיל עשירייה</p>;
  }
  const buttonStyle = "grid size-11 shrink-0 place-items-center rounded-xl bg-violet-800 text-white disabled:bg-slate-200 disabled:text-slate-600";
  return (
    <div className="pack-picker flex items-center justify-between gap-1 rounded-xl bg-background p-2" role="group" aria-label={`כמות ${unit}`}>
      <button
        type="button"
        aria-label={`הוספת ${item}`}
        disabled={packs >= limit}
        onClick={() => onChange(packs + 1)}
        className={buttonStyle}
      >
        <Plus aria-hidden="true" className="size-5" />
      </button>
      <span className={compact ? "text-sm font-black" : "text-2xl font-black"}>{packs} {unit}</span>
      <button
        type="button"
        aria-label={`הפחתת ${item}`}
        disabled={packs <= minimum}
        onClick={() => onChange(packs - 1)}
        className={buttonStyle}
      >
        <Minus aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
