"use server";

import Navbar from "@/components/common/Navbar";
import SellBooksForm from "@/components/forms/SellBooksForm";
import { getXataClient } from "@/src/xata";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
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

  // If there's no session or no user, redirect to login
  if (!session || !session.user) {
    return redirect("/login");
  }

  // If the user is not found in the database (e.g., account deleted), redirect to a logout page
  if (!dbUser) {
    return redirect("/logout");
  }

  return (
    <div className="flex flex-col justify-center items-center bg-gray-50">
      <Navbar session={session} />
      <h1 className="text-xl font-bold py-6">
        Please complete the form below.
      </h1>
      <SellBooksForm userId={dbUser?.id} />
    </div>
  );
}
