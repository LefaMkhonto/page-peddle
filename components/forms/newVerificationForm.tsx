"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BeatLoader } from "react-spinners";
import { useSearchParams } from "next/navigation";
import { newVerification } from "../../actions/new-verification";
import { FormSuccess } from "../custom/customFormSuccess";
import { FormError } from "../custom/customFormError";
import { Suspense } from "react";

export default function NewVerificationForm() {
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");

  const searchParams = useSearchParams();

  const token = searchParams?.get("token");
  console.log("this is the token used", token);

  const onSubmit = useCallback(() => {
    if (success || error) return;

    if (!token) {
      setError("Missing Token!");
    }

    newVerification(token)
      .then((data) => {
        if (data.error) {
          setError(data.error);
          setSuccess(undefined);
        } else {
          setSuccess(data.success);
          setError(undefined);
        }
      })
      .catch(() => {
        setError("Something went wrong");
        setSuccess(undefined);
      });
  }, [token, success, error]);

  useEffect(() => {
    onSubmit();
  }, [onSubmit]);

  return (
    <Suspense>
      <div className="flex items-center justify-center h-screen bg-white">
        <div className="flex flex-col rounded-xl p-4 ring-1 ring-black max-w-[500px] space-y-4">
          <p>Confirm your verification</p>
          {!success && !error && <BeatLoader />}
          {error && <FormError message={error} />}
          {success && <FormSuccess message={success} />}
          <Button
            className="bg-green-600 text-white hover:bg-green-400"
            asChild
          >
            <Link href="/login">Back to login</Link>
          </Button>
        </div>
      </div>
    </Suspense>
  );
}
