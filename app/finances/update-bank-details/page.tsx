import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import BookInformation from "@/components/common/BookInformation";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { useState } from "react";
import UpdateAccountDetailsForm from "@/components/forms/update-banking-details";
import Footer from "@/components/common/Footer";
import { cache } from "react";
import { Metadata } from "next";
import Link from "next/link";
import { ChevronLeftCircle } from "lucide-react";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
const getRecord = cache(async (postId: string) => {
  const userRes = await fetch(
    `${baseUrl}/api/database/book/getBookById?bookId=${postId}`
  );
  const bookData = await userRes.json();
  if (bookData.success != true) {
    console.error("Error:", bookData.error);
    return null;
  }
  const book = bookData.data;
  return book;
});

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
    <div className="flex flex-col justify-center min-h-screen items-center bg-white">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <div className="flex flex-col justify-center gap-y-5 mt-6 md:mt-12 mb-6 max-w-[700px]">
        {" "}
        <div className="flex items-center gap-4 max-w-[700px] w-full px-4  justify-between">
          <Link href={"/finances"}>
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-15 h-15"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
          <h1 className="text-3xl font-extrabold flex-grow ">Finances</h1>
        </div>
        <div>
          <UpdateAccountDetailsForm
            client_token={dbUser.tradesafe_token}
            name={dbUser.name}
            surname={dbUser.surname}
          />
        </div>
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
