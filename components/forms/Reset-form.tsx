"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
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
import { resetSchema } from "@/validation/reset";
import { useTransition, useState } from "react";
import { reset } from "@/actions/reset";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { generatePasswordResetToken } from "@/lib/tokens";

export default function ResetForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");

  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: {
      Email: "",
    },
  });

  async function onSubmit(values: z.infer<typeof resetSchema>) {
    setError("");
    setSuccess("");

    setError("");
    setSuccess("");

    startTransition(async () => {
      reset(values).then(async (data) => {
        setError(data.error);
        setSuccess(data.success);
      });
    });
  }

  return (
    <div className="flex items-center justify-center h-screen bg-white">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-4 ring-1 ring-black max-w-[500px]">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormLabel className="text-lg">Reset Password</FormLabel>
            <div className="w-full">
              <FormField
                control={form.control}
                name="Email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Email"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormDescription>
                      Type in your email address.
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
              Send reset email
            </Button>
            <FormDescription>
              <Button
                className="outline-green-600 hover:bg-green-100 font-normal w-full"
                asChild
                variant="outline"
              >
                <Link href="/login">Back to login</Link>
              </Button>
            </FormDescription>
            <FormDescription>
              If you do not have an account.
              <a href="/sign-up" className="underline text-black">
                Create an Account
              </a>
            </FormDescription>
          </form>
        </div>
      </Form>
    </div>
  );
}
