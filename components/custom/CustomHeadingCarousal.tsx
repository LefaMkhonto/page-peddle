"use client";
import * as React from "react";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

const cardContent = [
  { id: 1, content: " Buy " },
  { id: 2, content: " Sell " },
  { id: 3, content: " Buy " },
  { id: 4, content: " Sell " },
];

function createCard(record: any) {
  return (
    <CarouselItem key={record.id} className="flex items-center justify-center">
      <h1 className="text-3xl font-extrabold text-green-800 mt-2 mx-2">
        {record.content}
      </h1>
    </CarouselItem>
  );
}

export function CustomCarousalHeading() {
  return (
    <Carousel
      className="items-center justify-center text-center h-[38px] flex flex-col mt-2 "
      opts={{ loop: true }}
      plugins={[
        Autoplay({
          delay: 2000,
        }),
      ]}
      orientation="vertical"
    >
      <CarouselContent className="h-full">
        {cardContent.map((record: any) => createCard(record))}
      </CarouselContent>
    </Carousel>
  );
}
