import { Metadata } from "next";
import { getXataClient } from "@/src/xata";
import BoughtBooksInfo from "@/components/common/BoughtBooksInfo";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { signOut } from "next-auth/react";
import Navbar from "@/components/common/Navbar";
import Link from "next/link";
import { ChevronLeftCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/common/Footer";

export const metadata: Metadata = {
  title: "Bought Books",
};

export default async function Page() {
  const session = await getServerSession(authConfig);
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`
  );
  const userData = await userRes.json();
  if (userData.success != true) {
    console.error("Error:", userData.error);
  }
  const dbUser = userData.data;

  console.log("Session in ordered-books page:", session);
  console.log("DB User in ordered-books page:", dbUser);

  // If there's no session or no user, redirect to login
  if (!session || !session.user) {
    return redirect("/login");
  }

  // If the user is not found in the database (e.g., account deleted), redirect to a logout page
  if (!dbUser) {
    return redirect("/logout");
  }
  return (
    <div className="flex flex-col justify-center items-center bg-white">
      <Navbar session={session} />
      <div className="flex flex-col justify-center items-center gap-y-4 mt-6 md:mt-12 md:mb-4">
        <div className="flex items-center gap-4 max-w-[700px] w-full px-4">
          <Link href={"/"}>
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-15 h-15"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
          <h1 className="text-3xl font-extrabold flex-grow">Ordered books</h1>
        </div>
        <p className="max-w-[700px] px-4">
          These are books that you have either ordered or books that you have
          bought.
        </p>
      </div>
      <div className="mb-6 md:mb-12">
        <BoughtBooksInfo userID={dbUser?.id} />
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
