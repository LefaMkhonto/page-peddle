export const dynamic = "force-dynamic";

import React from "react";
import HomePage from "@/components/common/HomePage";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";

export default async function Home() {
  return (
    <main className="flex flex-col items-center bg-white w-full">
      <HomePage />
    </main>
  );
}
