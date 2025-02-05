import { Metadata } from "next";
import NewVerificationForm from "@/components/forms/newVerificationForm";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Verification",
};
export default function NewVerificationPage() {
  return (
    <Suspense>
      <div className="mx-4">
        <NewVerificationForm />
      </div>
    </Suspense>
  );
}
