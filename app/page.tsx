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
      <div className="flex items-center justify-center bg-gray-50 w-full">
        <HowToSell />
      </div>
      <div className="flex items-center justify-center bg-gray-50 w-full">
        <HowToBuy />
      </div>
      <Footer />
    </main>
  );
}
