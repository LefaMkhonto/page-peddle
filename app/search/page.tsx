"use server";

import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import SearchPage from "@/components/common/SearchPage";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { signOut } from "next-auth/react";
const xata = getXataClient();

export default async function Page() {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();

  return (
    <div className="flex flex-col justify-center items-center bg-gray-50">
      <Navbar session={session} />
      <div>
        <SearchPage />
      </div>
    </div>
  );
}
