"use client";

import Navbar from "@/components/common/Navbar";
import BuyBooks from "@/components/forms/SearchBooksForm";
import SellBooks from "@/components/common/SellBooks";
import WhyPPCarousel from "@/components/common/Carousel";
import HowToSell from "@/components/common/HowToSell";
import HowToBuy from "@/components/common/HowToBuy";

import Footer from "@/components/common/Footer";
import { CustomCarousalHeading } from "@/components/custom/CustomHeadingCarousal";
import { Metadata } from "next";
import PopularBooks from "@/components/common/PopularBooks";
import { motion } from "framer-motion";
import React from "react";

export default function MotionHome() {
  return (
    <div className="flex min-h-screen flex-col items-center bg-white">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col bg-white w-full gap-4 justify-center items-center md:gap-8 mlg:flex-row"
      >
        <motion.div
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="flex flex-col justify-center items-center max-w-[500px] min-w-[300px]"
        >
          <BuyBooks />
        </motion.div>
        <motion.div
          whileHover={{ scale: 1.02 }}
          transition={{ type: "spring", stiffness: 300 }}
          className="flex flex-col justify-center items-center max-w-[500px] min-w-[300px]"
        >
          <SellBooks />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
        className="flex items-center justify-center bg-black w-full"
      >
        <WhyPPCarousel />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col w-full justify-center bg-white"
      >
        <div className="flex flex-col pb-4 items-center justify-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex flex-row pb-4 mt-12 px-4 items-center"
          >
            <h1 className="text-3xl font-extrabold">How to </h1>
            <CustomCarousalHeading />
            <h1 className="text-3xl font-extrabold"> a book</h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="text-gray-600 items-center justify-center text-center max-w-[500px] px-4"
          >
            Pagepeddle aims to make trading books and textbooks as simple as
            possible. Buying and selling a textbook can be done in 4 simple
            steps.
          </motion.p>
        </div>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          className="flex flex-col mlg:flex-row w-full gap-8 justify-center h-full"
        >
          <div className="flex items-start justify-center bg-white w-full">
            <HowToSell />
          </div>
          <div className="w-auto h-0.5 mx-16 mlg:h-auto mlg:w-0.5 mlg:my-16 mlg:mx-0 bg-black"></div>
          <div className="flex items-start justify-center bg-white w-full">
            <HowToBuy />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
