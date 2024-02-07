import Image from "next/image";
import Navbar from "@/components/common/Navbar";
import BuyBooks from "@/components/common/BuyBooks";
import SellBooks from "@/components/common/SellBooks";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await getServerSession(authConfig);
  if (!session || !session.user) {
    redirect("/login");
  }
  console.log(session.user?.email);
  return (
    <main className="flex min-h-screen flex-col items-center">
      <Navbar />
      <div className="flex justify-between bg-gray-50 w-full">
        <BuyBooks />
        <SellBooks />
      </div>
    </main>
  );
}
