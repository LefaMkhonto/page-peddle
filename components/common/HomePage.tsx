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
import { CustomCarousalHeading } from "@/components/custom/CustomHeadingCarousal";
import { Metadata } from "next";
import PopularBooks from "@/components/common/PopularBooks";
import { motion } from "framer-motion";
import React from "react";
import MotionHome from "./MotionHome";

const xata = getXataClient();

export default async function HomePage() {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();
  if (dbUser != null)
    return (
      <div className="w-full max-w-[100vw] overflow-x-hidden">
        <Navbar session={session} />
        <MotionHome />
        <PopularBooks user={dbUser?.id} />
        <Footer />
      </div>
    );
}
