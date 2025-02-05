import { Metadata } from "next";
import NewPasswordForm from "@/components/forms/new-password-form";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";

export const metadata: Metadata = {
  title: "New Password",
};

export default async function NewPasswordPage() {
  const session = await getServerSession(authConfig);
  if (session) return redirect("/");
  return (
    <div className="mx-4">
      <NewPasswordForm />
    </div>
  );
}
