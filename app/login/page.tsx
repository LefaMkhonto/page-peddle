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
import { useEffect, useState } from "react";
import { redirect, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { signinLoginSchema } from "@/validation/signinLogin";
import { getXataClient } from "@/src/xata";
import { signIn } from "next-auth/react";
const xata = getXataClient();
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";

export default async function Home() {
  // const session = await getServerSession(authConfig);
  // if (session) return redirect("/");

  // const router = useRouter();
  const form = useForm<z.infer<typeof signinLoginSchema>>({
    defaultValues: {
      Email: "",
      Password: "",
    },
    resolver: zodResolver(signinLoginSchema),
  });
  async function onSubmit(values: z.infer<typeof signinLoginSchema>) {
    try {
      const signinResponse = await signIn("credentials", {
        email: values.Email,
        password: values.Password,
        redirect: false,
      });
      if (signinResponse && !signinResponse.error) {
        redirect("/");
      } else {
        form.setError("Email", {
          type: "manual",
          message: "Incorrect email or password",
        });
      }
    } catch (error) {
      console.error("An error occured inserting the record");
    }
  }
  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-6 mx-16 ring-1 ring-black max-w-[500px] ">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormLabel className="text-lg">Login</FormLabel>
            <div className="w-full">
              <FormField
                control={form.control}
                name="Email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Email" {...field} />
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
                name="Password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input
                        placeholder="Password"
                        {...field}
                        type="password"
                      />
                    </FormControl>
                    <FormDescription>Type in your password</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button className="bg-green-600 hover:bg-green-400" type="submit">
              Submit
            </Button>
            <FormDescription>
              If you don't have an account. <a>Sign up</a>
            </FormDescription>
          </form>
        </div>
      </Form>
    </div>
  );
}
