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
import { changeUserNameSchema } from "@/validation/changeUsername";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";
import { useTransition, useState } from "react";
import { signOut } from "next-auth/react";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

interface ChangeUsernameFormProps {
  name: string;
  surname: string;
  id: string;
}

export default function ChangeUsernameForm(props: any) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");

  const router = useRouter();
  const form = useForm<z.infer<typeof changeUserNameSchema>>({
    resolver: zodResolver(changeUserNameSchema),
    defaultValues: {
      Name: props.name,
      Surname: props.surname,
    },
  });
  async function onSubmit(values: z.infer<typeof changeUserNameSchema>) {
    setError("");
    setSuccess("");

    startTransition(async () => {
      const update = await xata.db.nextauth_users.update(props.id, {
        name: values.Name,
        surname: values.Surname,
      });

      setSuccess("Name successfully changed");
    });
  }
  return (
    <div className="flex items-center justify-center h-screen bg-gray-50">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-6 mx-16 ring-1 ring-black max-w-[500px] ">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormLabel className="text-lg">Change Name</FormLabel>
            <div className="w-full">
              <FormField
                control={form.control}
                name="Name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="page"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div>
              <FormField
                control={form.control}
                name="Surname"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Surname</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="peddle"
                        {...field}
                        disabled={isPending}
                      />
                    </FormControl>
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
              Update name
            </Button>
          </form>
        </div>
      </Form>
    </div>
  );
}
