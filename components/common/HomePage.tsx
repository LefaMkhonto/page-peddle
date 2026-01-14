import Navbar from "@/components/common/Navbar";
import BuyBooks from "@/components/forms/SearchBooksForm";
import SellBooks from "@/components/common/SellBooks";
import WhyPPCarousel from "@/components/common/Carousel";
import HowToSell from "@/components/common/HowToSell";
import HowToBuy from "@/components/common/HowToBuy";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import Footer from "@/components/common/Footer";
import { CustomCarousalHeading } from "@/components/custom/CustomHeadingCarousal";
import { Metadata } from "next";
import PopularBooks from "@/components/common/PopularBooks";
import PopularNewBooks from "@/components/common/PopularNewBooks";
import { motion } from "framer-motion";
import React from "react";
import MotionHome from "./MotionHome";

export default async function HomePage() {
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
      <MotionHome />
      <PopularBooks />
      <Footer />
    </div>
  );
}
