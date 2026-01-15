import { Metadata } from "next";
import { getXataClient } from "@/src/xata";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import ChangeEmailForm from "@/components/forms/changeEmailForm";
import Link from "next/link";
import Navbar from "@/components/common/Navbar";
import { ChevronLeftCircle } from "lucide-react";
import Footer from "@/components/common/Footer";

export const metadata: Metadata = {
  title: "Change Email",
};

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export default async function Page() {
  const session = await getServerSession(authConfig);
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
    <div className="flex flex-col justify-center min-h-screen items-center bg-white">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <div className="flex flex-col justify-center gap-y-5 mt-6 md:mt-12 mb-6 max-w-[700px]">
        <div className="flex items-center gap-4 max-w-[700px] w-full px-4 justify-between">
          <Link href={"/account-details"}>
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-15 h-15"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
          <h1 className="text-3xl font-extrabold flex-grow">Change Email</h1>
        </div>
        <div>
          <ChangeEmailForm email={session?.user?.email} />
        </div>
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
