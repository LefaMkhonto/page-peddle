"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import * as React from "react";
import { FormEvent, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";

import { cn } from "@/lib/utils";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import schools from "@/app/school";
import { uploadBookSchema } from "@/validation/uploadBooks";
import { z } from "zod";

import { getXataClient } from "@/src/xata";
const xata = getXataClient();

async function getStatus(ISBN: string) {
  const res = await fetch("https://openlibrary.org/isbn/" + ISBN + ".json");

  return res;
}
async function getBook(ISBN: string) {
  const res = await fetch("https://openlibrary.org/isbn/" + ISBN + ".json");

  return res.json();
}

export default function SellBooksForm() {
  const form = useForm<z.infer<typeof uploadBookSchema>>({
    defaultValues: {
      Isbn: "",
      School: "",
      Price: "",
    },
    resolver: zodResolver(uploadBookSchema),
  });
  async function onSubmit(values: z.infer<typeof uploadBookSchema>) {
    try {
      const status = await getStatus(values.Isbn);

      if (status.status === 200) {
        const book = await getBook(values.Isbn);
        console.log(book.title);
        const record = await xata.db.Book.create({
          name: book.title,
          isbn: parseFloat(values.Isbn),
          school: values.School,
          price: parseFloat(values.Price),
          sold: false,
        });
      } else {
        form.setError("Isbn", {
          type: "manual",
          message: "Book not found. Please check the ISBN and try again.",
        });
        console.log(status.status);
      }
    } catch (error) {
      console.error("An error occurred while fetching the book:", error);
    }
  }

  return (
    <Form {...form}>
      <div className="flex flex-col justify-center items-center rounded-xl p-6 mx-16 ring-1 ring-black max-w-[800px]">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="w-full">
            <FormField
              control={form.control}
              name="Isbn"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>ISBN</FormLabel>
                  <FormControl>
                    <Input placeholder="ISBN" {...field} />
                  </FormControl>
                  <FormDescription>
                    Type in the 13 digit ISBN number of the book.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="School"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>School</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? schools.find(
                                (school) => school.value === field.value
                              )?.label
                            : "Select school..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-[500px] p-0">
                      <Command>
                        <CommandInput placeholder="Search school..." />
                        <CommandEmpty>No school found.</CommandEmpty>
                        <CommandGroup>
                          {schools.map((school) => (
                            <CommandItem
                              value={school.label}
                              key={school.value}
                              onSelect={() => {
                                form.setValue("School", school.label);
                              }}
                            >
                              <Check
                                className={cn(
                                  "mr-2 h-4 w-4",
                                  field.value === school.value
                                    ? "opacity-100"
                                    : "opacity-0"
                                )}
                              />
                              {school.label}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Select the tertiary institution that you are currently
                    attending.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="Price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Price</FormLabel>
                  <FormControl>
                    <Input placeholder="Price" {...field} />
                  </FormControl>
                  <FormDescription>
                    The amount you wish to charge for your book.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button className="bg-green-600 hover:bg-green-400" type="submit">
            Submit
          </Button>
        </form>
      </div>
    </Form>
  );
}
