import { Metadata } from "next";
import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import SearchPage from "@/components/common/SearchPage";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { redirect } from "next/navigation";
import { signOut } from "next-auth/react";
import Footer from "@/components/common/Footer";
const xata = getXataClient();

export const metadata: Metadata = {
  title: "Search",
};

export default async function Page() {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();
  if (dbUser != null)
    return (
      <div className="flex flex-col justify-center items-center bg-white w-full">
        <Navbar session={session} />
        <div className="my-6 md:my-12">
          <SearchPage user={dbUser.id} />
        </div>
        <Footer />
      </div>
    );
}
