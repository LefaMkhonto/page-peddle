"use client";

import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import AlertDialogue from "@/components/common/AlertDialogue";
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
import { useSearchParams } from "next/navigation";
import CustomAlertDialog from "./CustomAlertDialogue";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export default function CustomSearchBar() {
  const searchParams = useSearchParams();

  const Isbn = searchParams?.get("isbn");
  const Varsity = searchParams?.get("school");

  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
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
    setLoading(true);
    const status = await getStatus(values.Isbn);

    if (status.status === 200) {
      router.push("/search?isbn=" + values.Isbn + "&school=" + values.School);
      setOpen(false);
    } else {
      form.setError("Isbn", {
        type: "manual",
        message: "Book does not exist. Please check the ISBN and try again.",
      });
      setLoading(false);
    }
  }
  const handleClickRed = async () => {
    setOpen(false);
    setLoading(true);
  };

  const openDialog = () => {
    setLoading(false);
    setOpen(true);
  };

  const closeDialog = () => {
    if (!loading) {
      setOpen(false);
      setLoading(true);
    }
  };

  return (
    <div>
      <div
        className="flex cursor-pointer !important items-center ring-1 ring-black space-x-3 sm:space-x-4 rounded-full p-2 px-4 my-2"
        onClick={openDialog}
      >
        <p className="text-slate-400 text-sm">{Isbn ? Isbn : "ISBN"}</p>
        <div className="w-[1px] h-4 bg-black"></div>
        <p className="text-slate-400 text-sm">
          {Varsity ? Varsity : "Varsity"}
        </p>
        <div className="w-[1px] h-4 bg-black"></div>
        <div className="rounded-full bg-green-600 p-2">
          <Search color="#fff" size={13} />
        </div>
      </div>
      <div className="flex ">
        <CustomAlertDialog open={open} onClose={closeDialog} loading={loading}>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="flex flex-col justify-between w-full space-y-3">
                <FormLabel>Search by ISBN and Varsity</FormLabel>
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
                                    (school: any) =>
                                      school.value === field.value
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
          <button
            onClick={closeDialog}
            className="w-full ring-1 ring-green-600 text-black rounded-sm hover:bg-green-50 p-2 mt-2"
            disabled={loading} // Disable close button during loading
          >
            Close
          </button>
        </CustomAlertDialog>
      </div>
    </div>
  );
}
