export const dynamic = "force-dynamic";

import React from "react";
import HomePage from "@/components/common/HomePage";

export default async function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center bg-white">
      <HomePage />
    </main>
  );
}
