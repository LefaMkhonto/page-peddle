import * as React from "react";

import { HomeCard } from "./HomeCard";
import { HowToCard } from "./HowToCard";

const cardContent = [
  {
    id: 1,
    image: "",
    title: "Upload book",
    content:
      // change all the contents to necessary information
      "We all know the struggles of being a student so make a bit of cash to take that special someone on a date",
    alt: "Image of extra cash",
  },
  {
    id: 2,
    image: "",
    title: "Recieve offer",
    content:
      "No one likes a hoarder so sell your textbook to organise your life",
    alt: "Clearing storage",
  },
  {
    id: 3,
    image: "",
    title: "Meet up and exchange",
    content:
      "No one got through school alone, meet people that have propably done that module and get guidance",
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
      className="flex-row-reverse"
    />
  );
}

export default function HowToSell() {
  return (
    <div className="mx-12 mt-12 flex flex-col items-center justify-center">
      <h1 className="text-3xl text-justify font-extrabold">How to Sell</h1>
      <div className="flex flex-col justify-between bg-gray-50 w-full p-4">
        {cardContent.map((record: any) => createCard(record))}
      </div>
    </div>
  );
}
