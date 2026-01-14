import { Metadata } from "next";
import Navbar from "@/components/common/Navbar";
import SellBooksForm from "@/components/forms/SellBooksForm";
import { getXataClient } from "@/src/xata";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import {
  redirect,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ChevronLeftCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/common/Footer";

export const metadata: Metadata = {
  title: "Upload book",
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
  // If there's no session or no user, redirect to login
  if (!session || !session.user) {
    return redirect("/login");
  }

  // If the user is not found in the database (e.g., account deleted), redirect to a logout page
  if (!dbUser) {
    return redirect("/logout");
  }

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-white ">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <div className="flex flex-col justify-center items-center gap-y-5 mt-6 md:mt-12 mb-6">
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
          <h1 className="text-3xl font-extrabold flex-grow ">
            Upload your Book to sell
          </h1>
        </div>
        <p className="max-w-[700px]  px-4">
          Complete the form below to upload your book onto PagePeddle, to be
          able to sell your book to another student.
        </p>
      </div>
      <div className="mb-12 ">
        <SellBooksForm userId={dbUser?.id} />
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
