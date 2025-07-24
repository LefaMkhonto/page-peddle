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
import { ScrollArea } from "@/components/ui/scroll-area";
import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, SubmitHandler } from "react-hook-form";
import { Check, ChevronsUpDown } from "lucide-react";
import { buyBookSchema } from "@/validation/buyBook";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getXataClient } from "@/src/xata";
import { getStatus } from "@/data/book";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export default function BuyBooks() {
  const [schools, setSchools] = useState<any>([]);

  const form = useForm<z.infer<typeof buyBookSchema>>({
    defaultValues: {
      Isbn: "",
      School: "",
    },
    resolver: zodResolver(buyBookSchema),
  });

  //getting schools from database
  useEffect(() => {
    async function fetchData() {
      try {
        const schoolsRes = await fetch(
          `${baseUrl}/api/database/school/getSchoolsValueLabel`
        );
        const schoolsData = await schoolsRes.json();
        if (schoolsData.success != true) {
          console.error("Error:", schoolsData.error);
        }
        const schools = schoolsData.data;
        setSchools(schools);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  }, []);

  const router = useRouter();

  async function onSubmit(values: z.infer<typeof buyBookSchema>) {
    const status = await getStatus(values.Isbn);

    if (status.status === 200) {
      router.push("/search?isbn=" + values.Isbn + "&school=" + values.School);
    } else {
      form.setError("Isbn", {
        type: "manual",
        message: "Book does not exist. Please check the ISBN and try again.",
      });
    }
  }

  return (
    <div className="flex flex-col items-center max-w-[500px] p-6 md:p-12 ">
      <h1 className="text-3xl text-justify font-extrabold mb-4">Buy Books</h1>
      <div className="">
        <p className="text-justify pb-4">
          Buy second hand books from other students who are looking to sell
          their books. Meet directly with the other student to complete the
          acquisition of the book.
        </p>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <div className="flex flex-col justify-between w-full space-y-3">
              <FormField
                control={form.control}
                name="Isbn"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="ISBN" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="School"
                render={({ field }) => (
                  <FormItem className="flex flex-col">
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
                                  (school: any) => school.value === field.value
                                )?.label
                              : "Select school..."}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>

                      <PopoverContent className="max-w-[300px] carousal:max-w-[400px] sm:max-w-[500px] p-0">
                        <Command>
                          <CommandInput placeholder="Search school..." />
                          <CommandEmpty>No school found.</CommandEmpty>
                          <ScrollArea className="h-72 rounded-md">
                            <CommandGroup>
                              {schools.map((school: any) => (
                                <CommandItem
                                  value={school.label}
                                  key={school.value}
                                  onSelect={() => {
                                    form.setValue("School", school.value);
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
                          </ScrollArea>
                        </Command>
                      </PopoverContent>
                    </Popover>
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
