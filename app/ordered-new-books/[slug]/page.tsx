"use server";

import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import BoughtBookDetails from "@/components/common/BoughtBookDetails";
import OrderedNewBookDetails from "@/components/common/OrderedNewBookDetail";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import Footer from "@/components/common/Footer";
import { cache } from "react";
import { Metadata } from "next";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
const getRecord = cache(async (postId: string) => {
  const userRes = await fetch(
    `${baseUrl}/api/database/orders/getNewBookOrderByOrderId?orderId=${postId}`
  );
  const bookData = await userRes.json();
  if (bookData.success != true) {
    console.error("Error:", bookData.error);
  }
  const book = bookData.data;
  return book;
});

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const record = await getRecord(params.slug);
  return {
    title: `${record?.id} - Ordered New books`,
  };
}

export default async function Page({ params }: { params: { slug: string } }) {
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
  const record = await getRecord(params.slug);

  if (!record) {
    notFound();
  }

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-white">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <div>
        <OrderedNewBookDetails orderId={record?.id} />
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
