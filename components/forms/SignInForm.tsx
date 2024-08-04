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
import { signinSchema } from "@/validation/signin";
import { signin } from "@/actions/signin";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { useTransition, useState } from "react";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export default function SignInForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");

  const router = useRouter();
  const form = useForm<z.infer<typeof signinSchema>>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      Email: "",
      Password: "",
      Username: "",
    },
  });
  async function onSubmit(values: z.infer<typeof signinSchema>) {
    setError("");
    setSuccess("");

    startTransition(() => {
      signin(values).then((data) => {
        setError(data.error);
        setSuccess(data.success);
      });
    });
    // try {
    //   const users = await xata.db.nextauth_users
    //     .filter({
    //       email: values.Email,
    //     })
    //     .getMany();
    //   console.log(users);
    //   if (users.length === 0) {
    //     const record = await xata.db.nextauth_users.create({
    //       email: values.Email,
    //       password: values.Password,
    //       name: values.Username,
    //     });
    //     await fetch("/api/welcome", {
    //       method: "POST",
    //       body: JSON.stringify({
    //         email: values.Email,
    //         firstName: values.Username, // dynamic name
    //       }),
    //     });
    //     router.push("/");
    //   } else {
    //     form.setError("Email", {
    //       type: "manual",
    //       message: "This email already has an account. Please login",
    //     });
    //   }
    // } catch (error) {
    //   console.error("An error occured inserting the record");
    // }
  }
  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-6 mx-16 ring-1 ring-black max-w-[500px] ">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormLabel className="text-lg">Create an Account</FormLabel>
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
            <div className="w-full">
              <FormField
                control={form.control}
                name="Username"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Username" {...field} />
                    </FormControl>
                    <FormDescription>
                      Create a username for the platform.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full">
              <FormField
                control={form.control}
                name="Password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Password"
                        {...field}
                        type="password"
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormDescription>
                      Create your password. minimum of 8 characters.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormError message={error} />
            <FormSuccess message={success} />
            <Button
              className="bg-green-600 hover:bg-green-400"
              type="submit"
              disabled={isPending}
            >
              Create Account
            </Button>
            <FormDescription>
              If you already have an account.{" "}
              <a href="/login" className="underline text-black">
                login
              </a>
            </FormDescription>
          </form>
        </div>
      </Form>
    </div>
  );
}
