import * as React from "react";

import { HowToCard } from "./HowToCard";

const cardContent = [
  {
    id: 1,
    image: "/one.svg",
    title: "Upload book",
    content:
      // change all the contents to necessary information
      "Complete the simple form and your book can be found on PagePeddle for students to purchase.",
    alt: "Image of extra cash",
  },
  {
    id: 2,
    image: "/two.svg",
    title: "Recieve offer",
    content:
      "Once a student orders the book you have uploaded, you will receive an email confirming the order.",
    alt: "Clearing storage",
  },
  {
    id: 3,
    image: "/three.svg",
    title: "Communicate",
    content:
      "Communicate with the student the in-built messaging feature about the payment and delivery of the book.",
    alt: "Two students interacting",
  },
  {
    id: 4,
    image: "/Four.svg",
    title: "Meet and exchange",
    content:
      "Meet up and complete the transaction by recieving your payment, delivering the book, and typing in the delivery code from the buyer.",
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
      type="normal"
    />
  );
}

export default function HowToSell() {
  return (
    <div className=" flex flex-col items-center justify-center mb-0 mlg:mb-12">
      <h1 className="text-2xl text-green-800 text-justify font-extrabold pb-4 md:pb-0">
        Selling
      </h1>
      <div className="flex flex-col gap-y-4 md:gap-1 bg-white w-full ">
        {cardContent.map((record: any) => createCard(record))}
      </div>
    </div>
  );
}
