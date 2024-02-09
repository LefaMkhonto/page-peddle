"use server";

import Navbar from "@/components/common/Navbar";
import SellBooksForm from "@/components/forms/SellBooksForm";
import { getXataClient } from "@/src/xata";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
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
      <Navbar />
      <h1 className="text-xl font-bold py-6">
        Please complete the form below.
      </h1>
      <SellBooksForm userId={dbUser?.id} />
    </div>
  );
}
