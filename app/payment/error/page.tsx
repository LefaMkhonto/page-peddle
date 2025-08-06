"use client";

import { Suspense } from "react";

import PaymentFailure from "@/components/common/PaymentFailure";

export default function Page() {
  return (
    <Suspense>
      <PaymentFailure />
    </Suspense>
  );
}
