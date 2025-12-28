"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import * as React from "react";
import { startTransition, useState } from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { deleteAccount } from "@/actions/delete-account";
import AlertDialogue from "@/components/common/AlertDialogue";
import CustomeAlertDialogFunction from "@/components/custom/CustomAlertDialogFunction";
import { tokenAccountWithdraw } from "@/src/graphql/mutations/token-account-withdraw";
import CustomeAlertDialogContent from "../custom/CustomAlertDialogContent";
import { withdrawFunds } from "@/actions/withdraw-funds";

interface FinanceDetailsProps {
  balance: number | null;
  accountNumber: string | undefined;
  accountType: string | undefined;
  bankName: string | undefined;
  branchCode: string | undefined;
  client_token: string;
}

export default function FinanceDetails(props: FinanceDetailsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState(
    "The funds have been withdrawn successfully"
  );
  const [description, setDescription] = useState(
    "The funds should reflect in you account in 3-5 working days."
  );

  const handleClickRed = async () => {
    setOpen(true);
    setLoading(false);
  };

  const handleSubmit = () => {
    setOpen(true);
    setLoading(true);
    startTransition(() => {
      withdrawFunds(props.client_token, props.balance).then((data) => {
        if (data.error) {
          setTitle("Error withdrawing funds");
          setDescription(
            "There was an error withdrawing your funds. Please try again later."
          );
          setLoading(false);
          console.error("Error withdrawing funds:");
        } else {
          setLoading(false);
        }
      });
    });
  };

  const cancel = () => {
    setOpen(false);
  };

  return (
    <div className="flex flex-col items-center bg-white sm:px-6 lg:px-8">
      <div className="flex flex-col max-w-[800px]">
        <div className="flex flex-col sm:flex-row p-4 mlg:px-10 my-4 ring-1 ring-black rounded-lg mx-4 gap-5 justify-between">
          <div className="flex items-center gap-2 flex-col justify-items-center">
            <h2 className="text-4xl font-bold mb-4 mt-3">
              Balance: R{props.balance ?? 0}
            </h2>
            {props.balance != 0 && (
              <Button
                className="bg-green-600 hover:bg-green-400 w-full sm:w-auto"
                onClick={handleSubmit}
              >
                Withdraw Funds
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2 flex-col justify-items-center">
            <div className="bg-gray-100 rounded-lg p-6 w-full max-w-md mb-4 shadow">
              {props.accountNumber &&
              props.bankName &&
              props.accountType &&
              props.branchCode ? (
                <div>
                  <div className="mb-2">
                    <span className="font-semibold">Account Number:</span>{" "}
                    {props.accountNumber}
                  </div>
                  <div className="mb-2">
                    <span className="font-semibold">Account Type:</span>{" "}
                    {props.accountType}
                  </div>
                  <div className="mb-2">
                    <span className="font-semibold">Bank Name:</span>{" "}
                    {props.bankName}
                  </div>
                  <div className="mb-2">
                    <span className="font-semibold">Branch Code:</span>{" "}
                    {props.branchCode}
                  </div>
                </div>
              ) : (
                <div className="text-gray-500">
                  You have not uploaded your account details.
                  <div className="mt-2 text-sm text-red-600">
                    You cannot withdraw funds until you upload your bank account
                    details.
                  </div>
                </div>
              )}
            </div>
            <Button
              asChild
              className="bg-green-600 hover:bg-green-400 w-full sm:w-auto"
            >
              <Link href={`/finances/update-bank-details`}>
                Update Account Details
              </Link>
            </Button>
          </div>
        </div>
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogContent title={title} description={description} />
      </AlertDialogue>
    </div>
  );
}
