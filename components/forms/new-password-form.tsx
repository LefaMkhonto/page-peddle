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
import { newPasswordSchema } from "@/validation/reset-password";
import { useTransition, useState } from "react";
import { newPassword } from "@/actions/new-password";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { useSearchParams } from "next/navigation";

import { Eye } from "lucide-react";
import { EyeOff } from "lucide-react";

export default function NewPasswordForm() {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token");

  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<z.infer<typeof newPasswordSchema>>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: {
      Password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof newPasswordSchema>) {
    setError("");
    setSuccess("");

    setError("");
    setSuccess("");

    startTransition(() => {
      newPassword(values, token).then((data) => {
        setError(data.error);
        setSuccess(data.success);
      });
    });
  }

  return (
    <div className="flex items-center justify-center h-screen bg-white">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-4  ring-1 ring-black max-w-[500px]">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormLabel className="text-lg">Enter a new Password</FormLabel>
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
              Reset Password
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
          </form>
        </div>
      </Form>
    </div>
  );
}
