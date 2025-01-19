import * as React from "react";
import { HowToCard } from "./HowToCard";

const cardContent = [
  {
    id: 1,
    image: "/one.svg",
    title: "Search for book",
    content:
      // change all the contents to necessary information
      "Search by your varsity and by typing in the 13 or 10 digit ISBN number at the back of your book.",
    alt: "Image of extra cash",
  },
  {
    id: 2,
    image: "/two.svg",
    title: "Order a book",
    content:
      "Order the book that meets your price, varsity and condition requirement; and recieve a confirmation email.",
    alt: "Clearing storage",
  },
  {
    id: 3,
    image: "/three.svg",
    title: "Communicate ",
    content:
      "Communicate via the in-built messaging feature on how you will pay for the book and where you can recieve the book.",
    alt: "Two students interacting",
  },
  {
    id: 4,
    image: "/Four.svg",
    title: "Pay and receive",
    content:
      "Afterwards meet up with the seller and recieve your book after paying for your book and giving the seller your delivery code.",
    alt: "Two students interacting",
  },
];

function createCard(record: any) {
  return (
    <HowToCard
      key={record.id}
      title={record.title}
      content={record.content}
      alt={record.alt}
      url={record.image}
      type="reverse"
    />
  );
}

export default function HowToBuy() {
  return (
    <div className=" flex flex-col items-center justify-center mb-12">
      <h1 className="text-2xl text-green-800 text-justify font-extrabold pb-4 md:pb-0">
        Buying
      </h1>
      <div className="flex flex-col gap-y-4 md:gap-1 bg-white w-full">
        {cardContent.map((record: any) => createCard(record))}
      </div>
    </div>
  );
}
