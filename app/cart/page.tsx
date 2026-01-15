import { Metadata } from "next";
import { redirect, useRouter } from "next/navigation";
import { getXataClient } from "@/src/xata";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import LoginForm from "@/components/forms/LoginForm";
import CartBooks from "@/components/common/CartItems";
import Navbar from "@/components/common/Navbar";

export const metadata: Metadata = {
  title: "Cart",
};

export default async function Home() {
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
  return (
    <div className="w-full max-w-[100vw] overflow-x-hidden">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <CartBooks userId={dbUser.id} />
    </div>
  );
}
