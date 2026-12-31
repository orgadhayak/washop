import Image from "next/image";
import type { PaymentMethod } from "@/lib/deals";

export function PaymentMark({ method }: { method: PaymentMethod }) {
  return method === "bit"
    ? <Image src="/brand/bit.jpg" alt="bit" width={38} height={38} className="rounded-xl" />
    : <Image src="/brand/paybox.webp" alt="PayBox" width={108} height={30} />;
}

export function PaymentMarks() {
  return (
    <span className="inline-flex items-center gap-3" dir="ltr">
      <PaymentMark method="bit" />
      <PaymentMark method="PayBox" />
    </span>
  );
}
