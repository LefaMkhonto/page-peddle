import Image from "next/image";
import Navbar from "@/components/common/Navbar";
import BuyBooks from "@/components/common/BuyBooks";
import SellBooks from "@/components/common/SellBooks";

export default async function Home() {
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
