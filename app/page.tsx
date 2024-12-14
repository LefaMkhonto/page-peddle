import Navbar from "@/components/common/Navbar";
import BuyBooks from "@/components/forms/SearchBooksForm";
import SellBooks from "@/components/common/SellBooks";
import WhyPPCarousel from "@/components/common/Carousel";
import HowToSell from "@/components/common/HowToSell";
import HowToBuy from "@/components/common/HowToBuy";

import { getXataClient } from "@/src/xata";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import Footer from "@/components/common/Footer";

const xata = getXataClient();

export default async function Home() {
  const session = await getServerSession(authConfig);

  return (
    <main className="flex min-h-screen flex-col items-center">
      <Navbar session={session} />
      <div className="flex justify-between bg-gray-50 w-full">
        <BuyBooks />
        <SellBooks />
      </div>
      <div className="flex items-center justify-center bg-black w-full">
        <WhyPPCarousel />
      </div>
      <div className="flex flex-col w-full items-center justify-center bg-gray-50">
        <div className="w-full p-4 items-center justify-center">
          <h1 className="text-3xl text-justify font-extrabold">
            How to sell/Buy a book
          </h1>
          <p className="text-gray-600 ">
            Pagepeddle allows you to sell or buy a textbook from another student
            in 3 simple steps
          </p>
        </div>
        <div className="flex w-full">
          <div className="flex items-center justify-center bg-gray-50 w-full">
            <HowToSell />
          </div>
          <div className="flex items-center justify-center bg-gray-50 w-full">
            <HowToBuy />
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
