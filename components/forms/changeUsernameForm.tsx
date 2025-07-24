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
import { changeUserName } from "@/actions/change-username";

interface ChangeUsernameFormProps {
  name: string;
  surname: string;
  id: string;
}

export default function ChangeUsernameForm(props: ChangeUsernameFormProps) {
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
      changeUserName(values.Name, props.surname, props.id).then(
        async (data) => {
          if (data.success === true) {
            setSuccess("Name successfully changed");
          } else {
            setError("Failed attempting to change userName");
          }
        }
      );
    });
  }
  return (
    <div className="flex flex-col items-center bg-white mt-6 px-4">
      <Form {...form}>
        <div className="flex flex-col rounded-xl p-4 ring-1 ring-black max-w-[500px] ">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
              className="bg-green-600 hover:bg-green-400 w-full"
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
