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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { Input } from "@/components/ui/input";
import { Textarea } from "../ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import * as React from "react";
import { useState, useEffect, useRef, useTransition } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogContent from "@/components/custom/CustomAlertDialogContent";
import { FormError } from "../custom/customFormError";
import { FormSuccess } from "../custom/customFormSuccess";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import Cropper from "react-cropper";
import "cropperjs/dist/cropper.css";

import { cn } from "@/lib/utils";
import { Info } from "lucide-react";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { updateBankDetailsSchema } from "@/validation/updateBankDetails";
import { z } from "zod";
import { updateBankDetails } from "@/actions/update-account-details";

interface UpdateAccountDetailsFormProps {
  client_token: string;
  name: string;
  surname: string;
}

export default function UpdateAccountDetailsForm(
  props: UpdateAccountDetailsFormProps
) {
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [banks, setBanks] = useState<any>([]);
  const [isPending, startTransition] = useTransition();

  const form = useForm<z.infer<typeof updateBankDetailsSchema>>({
    defaultValues: {
      AccountNumber: "",
      Bank: "",
      AccountType: "",
    },
    mode: "onChange",
    resolver: zodResolver(updateBankDetailsSchema),
  });

  useEffect(() => {
    async function fetchData() {
      try {
        const banksRes = await fetch(`/api/database/bank/getBanks`);
        const banksData = await banksRes.json();
        if (banksData.success != true) {
          console.error("Error:", banksData.error);
        }
        const banks = banksData.data;
        setBanks(banks);
      } catch (error) {
        console.error("Error fetching records:", error);
      }
    }
    fetchData();
  }, []);

  async function onSubmit(values: z.infer<typeof updateBankDetailsSchema>) {
    setError("");
    setSuccess("");
    startTransition(() => {
      updateBankDetails(
        values,
        props.client_token,
        props.name,
        props.surname
      ).then(async (data: any) => {
        if (data) {
          if (data.error) {
            setError("An error occurred while updating your account details.");
          } else if (data.success) {
            setSuccess("Your account details have been updated successfully.");
          }
        }
      });
    });
  }

  return (
    <Form {...form}>
      <div className="flex flex-col justify-center items-center rounded-xl p-4 md:p-6 mx-6 md:mx-12 ring-1 ring-black max-w-[800px] justify-items-center">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="w-full">
            <FormField
              control={form.control}
              name="AccountNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Number</FormLabel>
                  <FormControl>
                    <div className="flex space-x-2">
                      <Input placeholder="1234567891011" {...field} />
                    </div>
                  </FormControl>
                  <FormDescription>
                    Enter your bank account number. This is required for
                    withdrawals.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="Bank"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Bank Name</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          role="combobox"
                          className={cn(
                            "w-full justify-between",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value
                            ? banks.find(
                                (bank: any) => bank.value === field.value
                              )?.label
                            : "Select bank..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="max-w-[300px] carousal:max-w-[400px] sm:max-w-[500px] p-0">
                      <Command>
                        <CommandInput placeholder="Search bank..." />
                        <CommandEmpty>No Banks found.</CommandEmpty>
                        <ScrollArea className="h-72 rounded-md">
                          <CommandGroup>
                            {banks.map((bank: any) => (
                              <CommandItem
                                value={bank.label}
                                key={bank.value}
                                onSelect={() => {
                                  form.setValue("Bank", bank.value);
                                }}
                              >
                                <Check
                                  className={cn(
                                    "mr-2 h-4 w-4",
                                    field.value === bank.value
                                      ? "opacity-100"
                                      : "opacity-0"
                                  )}
                                />
                                {bank.label}
                              </CommandItem>
                            ))}
                          </CommandGroup>
                        </ScrollArea>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  <FormDescription>
                    Select your bank from the list. This is required for
                    withdrawals.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <div className="w-full">
            <FormField
              control={form.control}
              name="AccountType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Type</FormLabel>
                  <FormControl>
                    <div className="flex space-x-2">
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <SelectTrigger className="w-full">
                          <SelectValue
                            placeholder="Select an Acount type"
                            {...field}
                          />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="CHEQUE">Cheque</SelectItem>
                          <SelectItem value="SAVINGS">Savings</SelectItem>
                          <SelectItem value="TRANSMISSION">
                            Transmission
                          </SelectItem>
                          <SelectItem value="BOND">Bond</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </FormControl>
                  <FormDescription>
                    Select your account type. This is required for withdrawals.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormError message={error} />
          <FormSuccess message={success} />
          <Button
            className="bg-green-600 hover:bg-green-400 w-full font-bold"
            type="submit"
            disabled={isPending}
          >
            Submit
          </Button>
        </form>
      </div>
    </Form>
  );
}
