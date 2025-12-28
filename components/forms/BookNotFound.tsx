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
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTransition, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { bookNotFoundSchema } from "@/validation/bookNotFound";
import { bookNotFoundHere } from "@/actions/book-not-found";

interface bookNotFoundFormProps {
  userEmail: string;
}

export default function BookNotFoundForm(props: bookNotFoundFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");

  const form = useForm<z.infer<typeof bookNotFoundSchema>>({
    resolver: zodResolver(bookNotFoundSchema),
    defaultValues: {
      Isbn: "",
      Title: "",
    },
  });

  async function onSubmit(values: z.infer<typeof bookNotFoundSchema>) {
    setError("");
    setSuccess("");

    startTransition(() => {
      bookNotFoundHere(values, props.userEmail).then((data: any) => {
        if (data.success) {
          setSuccess("Book entry created successfully.");
          setTimeout(() => {
            router.push("/");
          }, 2000);
        } else {
          setError("Failed to create entry.");
        }
      });
    });
  }

  return (
    <div className="flex  bg-white p-4 sm:px-6 lg:px-8">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-4 ring-1 ring-black max-w-[500px] mt-4  ">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormLabel className="text-lg">ISBN upload</FormLabel>
            <div className="w-full">
              <FormField
                control={form.control}
                name="Isbn"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="1234567891011"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormDescription>
                      Type in the ISBN of the book
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full relative">
              <FormField
                control={form.control}
                name="Title"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="relative">
                        <Input placeholder="Page Peddle" {...field} />
                      </div>
                    </FormControl>
                    <FormDescription>
                      Type in the title of your book
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormError message={error} />
            <FormSuccess message={success} />
            <Button
              className="bg-green-600 hover:bg-green-400 w-full"
              type="submit"
              disabled={isPending}
            >
              Submit
            </Button>
          </form>
        </div>
      </Form>
    </div>
  );
}
