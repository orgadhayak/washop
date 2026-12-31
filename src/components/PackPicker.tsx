import { Minus, Plus } from "lucide-react";
import { minPacks } from "@/lib/deals";

type Props = {
  packs: number;
  limit: number;
  onChange: (packs: number) => void;
  compact?: boolean;
};

export function PackPicker({ packs, limit, onChange, compact = false }: Props) {
  const buttonStyle = "grid size-11 shrink-0 place-items-center rounded-xl bg-violet-800 text-white disabled:bg-slate-200 disabled:text-slate-600";
  return (
    <div className="pack-picker flex items-center justify-between gap-1 rounded-xl bg-background p-2" role="group" aria-label="כמות מארזים">
      <button
        type="button"
        aria-label="הוספת מארז"
        disabled={packs >= limit}
        onClick={() => onChange(packs + 1)}
        className={buttonStyle}
      >
        <Plus aria-hidden="true" className="size-5" />
      </button>
      <span className={compact ? "text-sm font-black" : "text-2xl font-black"}>{packs} מארזים</span>
      <button
        type="button"
        aria-label="הפחתת מארז"
        disabled={packs <= minPacks}
        onClick={() => onChange(packs - 1)}
        className={buttonStyle}
      >
        <Minus aria-hidden="true" className="size-5" />
      </button>
    </div>
  );
}
