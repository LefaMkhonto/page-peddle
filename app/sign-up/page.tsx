import { Metadata } from "next";
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import SignInForm from "@/components/forms/SignInForm";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default async function Home() {
  const session = await getServerSession(authConfig);
  if (session) return redirect("/");
  return (
    <div className="mx-4">
      <SignInForm />
    </div>
  );
}
