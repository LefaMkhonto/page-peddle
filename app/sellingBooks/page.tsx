"use server";

import { getXataClient } from "@/src/xata";
import SellBooksInfo from "@/components/common/SellBooksInfo";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import Navbar from "@/components/common/Navbar";
import Link from "next/link";
import { ChevronLeftCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/common/Footer";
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
      <div>
        <div className="flex items-center gap-8">
          <Link href={"/"}>
            <Button
              className="bg-gray-50 hover:bg-green-50 "
              size="icon"
              variant="ghost"
            >
              <ChevronLeftCircle className="w-64 h-64" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <h1 className="text-xl font-bold py-6">Selling/sold books</h1>
            <p>
              These are books that you have uploaded that are still on the
              market, in the process of being sold, or have been sold.
            </p>
          </div>
        </div>
        <SellBooksInfo email={session?.user?.email} />
      </div>
      <Footer />
    </div>
  );
}
