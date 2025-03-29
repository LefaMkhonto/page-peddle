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
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { changeEmailsSchema } from "@/validation/emailChange";
import { changeEmail } from "@/actions/change-email";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { useTransition, useState } from "react";
import { signOut } from "next-auth/react";
import { getXataClient } from "@/src/xata";
import { generateVerificationToken } from "@/lib/tokens";
const xata = getXataClient();

interface ChangeEmailFormProps {
  email: string | undefined | null;
}

export default function ChangeEmailForm(props: ChangeEmailFormProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");

  const router = useRouter();
  const form = useForm<z.infer<typeof changeEmailsSchema>>({
    resolver: zodResolver(changeEmailsSchema),
    defaultValues: {
      Email: "",
    },
  });
  async function onSubmit(values: z.infer<typeof changeEmailsSchema>) {
    setError("");
    setSuccess("");

    startTransition(async () => {
      if (props.email != undefined)
        changeEmail(values, props.email).then(async (data) => {
          setError(data.error);
          setSuccess(data.success);

          if (data.success === "Confirmation email sent") {
            const verificationToken = await generateVerificationToken(
              values.Email
            );
            await fetch(`/api/sendVerificationEmail`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                token: verificationToken.token,
                email: values.Email.toLowerCase(),
              }),
            });
            signOut();
          }
        });
    });
  }
  return (
    <div className="flex flex-col items-center bg-white mt-6 px-4">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-4  ring-1 ring-black max-w-[400px] mx-4 ">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="w-full">
              <FormField
                control={form.control}
                name="Email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="peddle@page.com"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormDescription>
                      Type in your new email address.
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
              Change Email
            </Button>
            <FormDescription>
              All updates related to book sales, deliveries, bought and sold
              books will be updated to your new email.
            </FormDescription>
            <FormDescription className="bold">
              You will be required to login again upon changing your email
            </FormDescription>
          </form>
        </div>
      </Form>
    </div>
  );
}
