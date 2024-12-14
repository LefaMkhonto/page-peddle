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
import { Eye } from "lucide-react";
import { EyeOff } from "lucide-react";

const xata = getXataClient();

export default function SignInForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [showPassword, setShowPassword] = useState(false);

  const router = useRouter();
  const form = useForm<z.infer<typeof signinSchema>>({
    resolver: zodResolver(signinSchema),
    defaultValues: {
      Email: "",
      Password: "",
      Name: "",
      Surname: "",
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
                name="Name"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Page" {...field} />
                    </FormControl>
                    <FormDescription>Type in your first name</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full">
              <FormField
                control={form.control}
                name="Surname"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Peddle" {...field} />
                    </FormControl>
                    <FormDescription>Type in you last name</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full relative">
              <FormField
                control={form.control}
                name="Password"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <div className="relative">
                        <Input
                          placeholder="Password"
                          {...field}
                          type={showPassword ? "text" : "password"} // Bind to showPassword state
                          disabled={isPending}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)} // Toggle state
                          className="absolute right-2 top-2 text-gray-600"
                          aria-label={
                            showPassword ? "Hide password" : "Show password"
                          }
                        >
                          {showPassword ? <EyeOff /> : <Eye />}
                        </button>
                      </div>
                    </FormControl>
                    <FormDescription>Type in your password</FormDescription>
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
