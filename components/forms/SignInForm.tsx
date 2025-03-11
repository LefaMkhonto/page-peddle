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
import { generateVerificationToken } from "@/lib/tokens";
import Link from "next/link";
import { Checkbox } from "../ui/checkbox";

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
      TermsOfUse: undefined,
    },
  });
  async function onSubmit(values: z.infer<typeof signinSchema>) {
    setError("");
    setSuccess("");

    startTransition(async () => {
      signin(values).then(async (data) => {
        setError(data.error);

        const user = await xata.db.nextauth_users
          .filter({ email: values.Email.toLowerCase() })
          .getFirst();

        if (data.success === "Confirmation email sent") {
          if (user && !user?.emailVerified) {
            const verificationToken = await generateVerificationToken(
              values.Email
            );
            await fetch(`/api/sendVerificationEmail`, {
              method: "POST",
              // headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                token: verificationToken.token,
                email: values.Email.toLowerCase(),
              }),
            });
          }
          setSuccess(data.success);
        }
      });
    });
  }
  return (
    <div className="flex items-center justify-center h-screen bg-white">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-4 ring-1 ring-black max-w-[500px] ">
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
            <div className="w-full relative">
              <FormField
                control={form.control}
                name="TermsOfUse"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>
                        Accept our{" "}
                        <Link href="/terms-of-service" className="underline">
                          terms and conditions
                        </Link>
                        ,{" "}
                        <Link href="/privacy-policy" className="underline">
                          privacy policy
                        </Link>{" "}
                        and,{" "}
                        <Link href="/cookie-policy" className="underline">
                          cookie policy
                        </Link>
                      </FormLabel>
                    </div>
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
