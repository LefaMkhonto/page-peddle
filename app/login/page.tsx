import { Metadata } from "next";
import { redirect, useRouter } from "next/navigation";
import { getXataClient } from "@/src/xata";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import LoginForm from "@/components/forms/LoginForm";

export const metadata: Metadata = {
  title: "Login",
};

const xata = getXataClient();
export default async function Home() {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();

  if (session) return redirect("/");
  return (
    <div className="mx-4">
      <LoginForm firstName={dbUser?.name} />
    </div>
  );
}
