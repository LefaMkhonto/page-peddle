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
import { useRouter, useSearchParams } from "next/navigation";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { getXataClient } from "@/src/xata";
import { generateVerificationToken } from "@/lib/tokens";

import { Eye } from "lucide-react";
import { EyeOff } from "lucide-react";

interface LoginFormProps {
  firstName: string | null | undefined;
}

const xata = getXataClient();

export default function LoginForm(props: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [showPassword, setShowPassword] = useState(false);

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
      const user = await xata.db.nextauth_users
        .filter({ email: values.Email.toLowerCase() })
        .getFirst();

      if (validationResponse.success === "Confirmation email sent") {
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

        setSuccess(validationResponse.success);
      } else if (validationResponse.success) {
        const signinResponse = await signIn("credentials", {
          email: validationResponse.email,
          password: validationResponse.password,
          redirect: false,
        });

        if (signinResponse && !signinResponse.error) {
          if (user?.first_time === true) {
            await fetch(`/api/welcome`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: values.Email.toLowerCase(),
                firstName: user.name,
              }),
            });

            await xata.db.nextauth_users.update(user.id, {
              first_time: false,
            });
          }
          setSuccess("Successful login");
          router.push("/");
        } else {
          setError("Invalid credentials");
        }
      } else {
        setError(validationResponse.error || "Validation failed");
      }
    });
  }

  return (
    <div className="flex items-center justify-center h-screen bg-white">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-4 ring-1 ring-black max-w-[500px]">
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
              className="bg-green-600 hover:bg-green-400 w-full"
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
                <Link href="reset">Forgot Password?</Link>
              </Button>
            </FormDescription>
            <FormDescription>
              If you do not have an account.{" "}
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
