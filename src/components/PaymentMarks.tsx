import Image from "next/image";
import { Landmark } from "lucide-react";
import type { PaymentMethod } from "@/lib/deals";

export function PaymentMark({ method }: { method: PaymentMethod }) {
  if (method === "העברה בנקאית") {
    return (
      <span className="flex flex-col items-center gap-0.5 text-xs font-black text-indigo-950">
        <Landmark className="size-5" aria-hidden="true" />{method}
      </span>
    );
  }
  return method === "bit"
    ? <Image src="/brand/bit.jpg" alt="bit" width={38} height={38} className="rounded-xl" />
    : <Image src="/brand/paybox.webp" alt="PayBox" width={108} height={30} className="h-auto max-w-full" />;
}

export function PaymentMarks() {
  return (
    <span className="inline-flex flex-wrap items-center gap-3" dir="ltr">
      <PaymentMark method="bit" />
      <PaymentMark method="PayBox" />
      <PaymentMark method="העברה בנקאית" />
    </span>
  );
}
