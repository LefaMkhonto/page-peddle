"use client";
export const dynamic = "force-dynamic";

import React, { useEffect, useState, useCallback } from "react";
import {
  Carousel,
  CarouselApi,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import CustomNewBookSearchBar from "@/components/custom/customNewBookSearchbar";
import { NewBookCard } from "@/components/common/NewBookCard";
import { cn } from "@/lib/utils";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";

interface NewBookRecord {
  id: string;
  name: string;
  authors: string[] | null;
  isbn: number | null;
  description: string | null;
  price: any;
  pictureUrls: string | null;
  orders?: number | null;
}

export default function PopularNewBooks() {
  const [popularNewBooks, setPopularNewBooks] = useState<NewBookRecord[]>([]);
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    async function loadPopular() {
      const res = await fetch(`/api/database/book/getNewPopularBooks`);
      const data = await res.json();
      if (data.success !== true) return;
      setPopularNewBooks(data.data || []);
    }
    loadPopular();
  }, []);

  useEffect(() => {
    if (!api) return;
    const handlePointerDown = () => setPaused(true);
    const handlePointerUp = () => setPaused(false);
    api.on("pointerDown", handlePointerDown);
    api.on("pointerUp", handlePointerUp);
    return () => {
      api.off("pointerDown", handlePointerDown);
      api.off("pointerUp", handlePointerUp);
    };
  }, [api]);

  useEffect(() => {
    if (!api) return;
    const id = setInterval(() => {
      if (!paused) {
        api.scrollNext();
      }
    }, 3500);
    return () => clearInterval(id);
  }, [api, paused]);

  const onMouseEnter = useCallback(() => setPaused(true), []);
  const onMouseLeave = useCallback(() => setPaused(false), []);

  return (
    <div className="w-full bg-white py-10 sm:py-6 px-2 sm:px-4">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <h2 className="text-3xl font-extrabold mb-4 text-center sm:text-left">
                New Books
              </h2>
              <p className="mt-2 sm:mt-4 text-sm sm:text-base text-gray-600">
                Browse the most ordered new textbooks. Scroll through and tap a
                title to learn more.
              </p>
            </div>
            <div className="w-full max-w-md sm:w-auto">
              <CustomNewBookSearchBar />
            </div>
          </div>
        </div>

        <div
          className="relative"
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          onFocusCapture={onMouseEnter}
          onBlurCapture={onMouseLeave}
        >
          <Carousel setApi={setApi} opts={{ align: "start", loop: true }}>
            <CarouselContent className="-ml-3">
              {popularNewBooks.map((book) => (
                <CarouselItem
                  key={book.id}
                  className={cn(
                    "pl-2",
                    "basis-1/2 sm:basis-1/3 lg:basis-1/4 xl:basis-1/5"
                  )}
                >
                  <NewBookCard book={book} />
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="-left-4 sm:-left-10" />
            <CarouselNext className="-right-4 sm:-right-10" />
          </Carousel>
        </div>

        {/* Bulk Textbook List Popover */}
        <div className="flex justify-center mt-3 sm:mt-3">
          <Popover>
            <PopoverTrigger asChild>
              <button className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors duration-200">
                Have a Textbook List?
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-80 sm:w-96">
              <div className="space-y-4">
                <div>
                  <h3 className="font-bold text-lg mb-2">
                    Bulk Textbook Orders
                  </h3>
                  <p className="text-sm text-gray-600 mb-4">
                    Do you have a list of textbooks or course materials you
                    need? We offer special discounts for bulk orders!
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-md p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold mt-0.5">✓</span>
                    <p className="text-sm text-gray-700">
                      <span className="font-semibold">5% Discount</span> on
                      orders of 5+ books
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-blue-600 font-bold mt-0.5">✓</span>
                    <p className="text-sm text-gray-700">
                      Perfect for{" "}
                      <span className="font-semibold">bursaries</span> and{" "}
                      <span className="font-semibold">
                        educational institutions
                      </span>
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-600 mb-3">
                    Email us your textbook list:
                  </p>
                  <a
                    href="mailto:orders@pagepeddle.co.za"
                    className="inline-block px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-md transition-colors duration-200 text-sm"
                  >
                    Send Email
                  </a>
                </div>

                <p className="text-xs text-gray-500 pt-2 border-t">
                  orders@pagepeddle.co.za
                </p>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>
    </div>
  );
}
