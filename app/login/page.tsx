import { Metadata } from "next";
import { redirect, useRouter } from "next/navigation";
import { getXataClient } from "@/src/xata";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import LoginForm from "@/components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Login",
};

export default async function Home() {
  const session = await getServerSession(authConfig);
  if (session) return redirect("/");
  return (
    <div className="mx-4">
      <LoginForm />
    </div>
  );
}
