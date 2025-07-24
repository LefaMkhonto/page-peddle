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

interface AccountDetailsProps {
  email: string | undefined | null;
  name: string | undefined | null;
  surname: string | undefined | null;
}

export default function AccountDetails(props: AccountDetailsProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);

  const handleClickRed = async () => {
    setOpen(true);
    setLoading(false);
  };

  const confirm = () => {
    setLoading(true);
    startTransition(async () => {
      if (props.email != undefined) {
        deleteAccount(props.email).then(async (data) => {
          signOut();
          router.push("/login");
          setLoading(false);
        });
      }
    });
  };

  const cancel = () => {
    setOpen(false);
  };

  const title = "Are you sure you want to delete your account";
  const description =
    "All books, orders, conversations, conversation data, and account information will be removed from our database.";

  return (
    <div className="flex flex-col items-center bg-white mt-6 px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-center items-center rounded-xl p-6 mx-auto ring-1 ring-black w-full max-w-[800px]">
        <div className="flex flex-col w-full mb-4">
          <h1 className="mb-2">Username</h1>
          <div className="flex items-center gap-4 flex-wrap">
            <Input
              placeholder={props.name + " " + props.surname}
              disabled
              className="w-full sm:w-auto"
            />
            <Button
              asChild
              className="bg-green-600 hover:bg-green-400 w-full sm:w-auto"
            >
              <Link href="/account-details/change-username">Change</Link>
            </Button>
          </div>
        </div>
        <div className="flex flex-col w-full mb-4">
          <h1 className="mb-2">Email</h1>
          <div className="flex items-center gap-4 flex-wrap">
            {props.email != undefined && (
              <Input
                placeholder={props.email}
                disabled
                className="w-full sm:w-auto"
              />
            )}
            <Button
              asChild
              className="bg-green-600 hover:bg-green-400 w-full sm:w-auto"
            >
              <Link href="/account-details/change-email">Change</Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-col w-full mb-4">
          <h1 className="mb-2">Password</h1>
          <div className="flex items-center gap-4 flex-wrap">
            <Input
              placeholder="********"
              className="w-full sm:w-auto"
              disabled
            />
            <Button
              className="bg-green-600 hover:bg-green-400 w-full sm:w-auto"
              onClick={async () => {
                await signOut({ redirect: false }); // prevent automatic redirect
                router.push("/reset");
              }}
            >
              Change
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 mt-6 w-full justify-center">
          <Button
            className="bg-red-600 hover:bg-red-400 justify-items-start w-full"
            onClick={handleClickRed}
          >
            <p className="text-base font-black">Delete Account</p>
          </Button>
          <Button
            variant="outline"
            className="border-red-600 text-red-600 hover:bg-red-100 w-full"
            onClick={() => {
              signOut();
              router.push("/logout");
            }}
          >
            Logout
          </Button>
        </div>
      </div>
      <AlertDialogue open={open} loading={loading}>
        <CustomeAlertDialogFunction
          title={title}
          description={description}
          confirm={confirm}
          cancel={cancel}
          green="Confirm deletion"
          red="Cancel"
        />
      </AlertDialogue>
    </div>
  );
}
