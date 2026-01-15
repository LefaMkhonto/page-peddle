import { Metadata } from "next";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import SearchPage from "@/components/common/SearchPage";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { signOut } from "next-auth/react";
import Footer from "@/components/common/Footer";
import NewBookSearchPage from "@/components/common/NewBookSearchPage";

export const metadata: Metadata = {
  title: "Search",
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
  if (dbUser != null)
    return (
      <div className="flex flex-col justify-center items-center bg-white w-full">
        <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
        <div className="my-6 md:my-12">
          <NewBookSearchPage user={dbUser.id} />
        </div>
        <Footer />
      </div>
    );
}
