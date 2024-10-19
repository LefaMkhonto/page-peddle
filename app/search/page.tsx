"use server";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { PostCard } from "@/components/common/PostCard";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import SearchPage from "@/components/common/SearchPage";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
const xata = getXataClient();

export default async function Page() {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();

  return (
    <div>
      <Navbar />
      <SearchPage userID={dbUser?.id} />
    </div>
  );
}
