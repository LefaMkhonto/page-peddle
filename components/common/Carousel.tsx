import * as React from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import { CarouselCard } from "./CarousalCard";
import Autoplay from "embla-carousel-autoplay";

const cardContent = [
  {
    id: 1,
    image: "",
    title: "Make extra cash",
    content:
      "We all know the struggles of being a student so make a bit of cash to take that special someone on a date",
    alt: "Image of extra cash",
  },
  {
    id: 2,
    image: "",
    title: "Clear up storage",
    content:
      "No one likes a hoarder so sell your textbook to organise your life",
    alt: "Clearing storage",
  },
  {
    id: 3,
    image: "",
    title: "Interact with other students",
    content:
      "No one got through school alone, meet people that have propably done that module and get guidance",
    alt: "Two students interacting",
  },
  {
    id: 4,
    image: "",
    title: "Decide on the right price for you",
    content:
      "Whether you're selling or you're buying, you can decide on how much money is 'enough' ",
    alt: "image of the right price for you",
  },
];

function createCard(record: any) {
  return (
    <CarouselItem key={record.id} className="">
      <CarouselCard
        key={record.id}
        title={record.title}
        content={record.content}
        alt={record.alt}
        url={record.image}
      />
    </CarouselItem>
  );
}

export default function WhyPPCarousel() {
  return (
    <div className="m-12 flex flex-col items-center justify-center">
      <h1 className="text-3xl text-justify font-extrabold mb-4 text-white">
        Why PagePeddle
      </h1>
      <Carousel className="w-[600px] ">
        <CarouselContent className="">
          {cardContent.map((record: any) => createCard(record))}
        </CarouselContent>
        <CarouselPrevious className="" />
        <CarouselNext className="" />
      </Carousel>
    </div>
  );
}
