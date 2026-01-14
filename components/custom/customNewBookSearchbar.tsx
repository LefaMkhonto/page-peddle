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
import { buyNewBookSchema } from "@/validation/search-new-book-form";
import { z } from "zod";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { getXataClient } from "@/src/xata";
import { getStatus } from "@/data/book";
import { useSearchParams } from "next/navigation";
import CustomAlertDialog from "./CustomAlertDialogue";

export default function CustomNewBookSearchBar() {
  const searchParams = useSearchParams();

  const search = searchParams?.get("search");

  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [schools, setSchools] = useState<any>([]);

  const form = useForm<z.infer<typeof buyNewBookSchema>>({
    defaultValues: {
      Search: "",
    },
    resolver: zodResolver(buyNewBookSchema),
  });

  const router = useRouter();

  async function onSubmit(values: z.infer<typeof buyNewBookSchema>) {
    router.push("/new-book-search?search=" + values.Search);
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
        <p className="text-slate-400 text-sm">{search ? search : "Search"}</p>
        <div className="flex-1"></div>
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
                <FormLabel>Search by ISBN or Title</FormLabel>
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
