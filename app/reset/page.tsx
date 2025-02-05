import { Metadata } from "next";
import ResetForm from "@/components/forms/Reset-form";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Reset Email",
};

export default async function ResetPage() {
  const session = await getServerSession(authConfig);
  if (session) return redirect("/");
  return (
    <div className="mx-4">
      <ResetForm />
    </div>
  );
}
