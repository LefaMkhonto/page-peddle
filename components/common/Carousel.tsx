"use client";

import * as React from "react";
import { useState, useCallback } from "react";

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
    image: "/ExtraCash.svg",
    title: "Make a little more extra cash",
    content:
      "We all know the struggles of being a student so make a bit of cash to take that special someone on a date",
    alt: "Image of extra cash",
  },
  {
    id: 2,
    image: "/ClearStorage.svg",
    title: "Clear up a little more storage",
    content:
      "No one likes a hoarder so sell your textbook to organise your life",
    alt: "Clearing storage",
  },
  {
    id: 3,
    image: "/interactWithStudents.svg",
    title: "Interact with other students",
    content:
      "No one got through school alone, meet people that have propably done that module and get guidance",
    alt: "Two students interacting",
  },
  {
    id: 4,
    image: "/RightPrice.svg",
    title: "Decide on the right price for you",
    content:
      "Whether you're selling or you're buying, you can decide on how much money is 'enough' ",
    alt: "image of the right price for you",
  },
];

function createCard(record: any) {
  return (
    <CarouselItem key={record.id}>
      <CarouselCard
        title={record.title}
        content={record.content}
        alt={record.alt}
        url={record.image}
      />
    </CarouselItem>
  );
}

export default function WhyPPCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [embla, setEmbla] = useState<any>(null);

  // Callback to handle slide changes
  const onSlideChange = useCallback(() => {
    if (!embla) return;
    setActiveIndex(embla.selectedScrollSnap());
  }, [embla]);

  // Initialize Embla's event listeners
  React.useEffect(() => {
    if (!embla) return;
    embla.on("select", onSlideChange);
    onSlideChange(); // Initial state
  }, [embla, onSlideChange]);

  return (
    <div className="m-12 flex flex-col items-center justify-center space-y-4">
      <h1 className="text-3xl text-justify font-extrabold text-white">
        Why PagePeddle
      </h1>
      <Carousel
        className="md:max-w-[600px] sm:max-w-[500px] max-w-[300px] h-auto sm:h-auto relative items-center"
        opts={{ loop: true }}
        setApi={setEmbla}
        plugins={[Autoplay({ delay: 4000 })]}
      >
        <CarouselContent>
          {cardContent.map((record: any) => createCard(record))}
        </CarouselContent>
        <CarouselPrevious className="hidden carousal:flex" />
        <CarouselNext className="hidden carousal:flex" />
      </Carousel>
      <div className="flex space-x-2 mt-[300px] sm:mt-6">
        {cardContent.map((_, index) => (
          <button
            key={index}
            onClick={() => embla?.scrollTo(index)}
            className={`w-3 h-3 rounded-full ${
              activeIndex === index ? "bg-green-500" : "bg-white"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
