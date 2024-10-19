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
import { loginSchema } from "@/validation/login";
import { useTransition, useState } from "react";
import { validateLogin } from "@/actions/login";
import { signIn } from "next-auth/react";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";

export default function LoginForm() {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      Email: "",
      Password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setError("");
    setSuccess("");

    startTransition(async () => {
      const validationResponse = await validateLogin(values);
      console.log(validationResponse);

      if (validationResponse.success === "Confirmation email sent") {
        setSuccess(validationResponse.success);
      } else if (validationResponse.success) {
        const signinResponse = await signIn("credentials", {
          email: validationResponse.email,
          password: validationResponse.password,
          redirect: false,
        });

        setSuccess("Successfull login");

        if (signinResponse && !signinResponse.error) {
          window.location.href = "/";
        } else {
          setError("Invalid credentials");
        }
      } else {
        setError(validationResponse.error || "Validation failed");
      }
    });
  }

  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-6 mx-16 ring-1 ring-black max-w-[500px]">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormLabel className="text-lg">Welcome back</FormLabel>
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
              Login
            </Button>
            <FormDescription>
              <Button
                className="px-0 font-normal underline text-black"
                size="sm"
                asChild
                variant="link"
              >
                <Link href="reset">Forgot Passowrd?</Link>
              </Button>
            </FormDescription>
            <FormDescription>
              If you don't have an account.{" "}
              <a href="/signin" className="underline text-black">
                Create an Account
              </a>
            </FormDescription>
          </form>
        </div>
      </Form>
    </div>
  );
}
