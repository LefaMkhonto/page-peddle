import { Metadata } from "next";
import Navbar from "@/components/common/Navbar";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { ChevronLeftCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import Footer from "@/components/common/Footer";
import BookNotFoundForm from "@/components/forms/BookNotFound";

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
      <div className="flex flex-col justify-center gap-y-5 mt-6 md:mt-12 mb-6 max-w-[700px]">
        <div className="flex items-center gap-4 max-w-[700px] w-full px-4">
          <Link href={"/upload-books"}>
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-15 h-15"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
          <h1 className="text-3xl font-extrabold flex-grow ">Book not found</h1>
        </div>
        <p className="max-w-[700px] px-4">
          Please submit the book details so we can add it to our database. Once
          it is available, we will notify you and you will be able to upload and
          sell your book.
        </p>
      </div>
      <div>
        <BookNotFoundForm userEmail={dbUser.email} />
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
