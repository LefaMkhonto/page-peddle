"use client";

import { Button } from "../ui/button";
import { Input } from "../ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Search } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { buyBookSchema } from "@/validation/buyBook";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { buyNewBookSchema } from "@/validation/search-new-book-form";
import { getStatus } from "@/data/book";

export default function BuyBooks() {
  const form = useForm<z.infer<typeof buyNewBookSchema>>({
    defaultValues: {
      Search: "",
    },
    resolver: zodResolver(buyBookSchema),
  });

  const router = useRouter();

  async function onSubmit(values: z.infer<typeof buyNewBookSchema>) {
    router.push("/new-book-search?search=" + values.Search);
  }

  return (
    <div className="flex flex-col items-center max-w-[500px] p-6 md:p-12 ">
      <h1 className="text-3xl text-justify font-extrabold mb-4">
        Buy New Books
      </h1>
      <div className="">
        <p className="text-justify pb-4">looking for New books</p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col justify-between w-full space-y-3">
              <FormField
                control={form.control}
                name="Search"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Isbn or book title" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                className="rounded-sm bg-green-600 hover:bg-green-400"
              >
                <Search />
                Search
              </Button>
            </div>
          </form>
        </Form>
      </div>
    </div>
  );
}
