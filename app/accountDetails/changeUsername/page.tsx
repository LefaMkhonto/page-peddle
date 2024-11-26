import ChangeUsernameForm from "@/components/forms/changeUsernameForm";
import { getXataClient } from "@/src/xata";
import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { signOut } from "next-auth/react";
import Navbar from "@/components/common/Navbar";
const xata = getXataClient();

export default async function ResetPage() {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();

  // If there's no session or no user, redirect to login
  if (!session || !session.user) {
    return redirect("/login");
  }

  // If the user is not found in the database (e.g., account deleted), redirect to a logout page
  if (!dbUser) {
    return redirect("/logout");
  }
  return (
    <div className="flex flex-col justify-center items-center bg-gray-50">
      <Navbar session={session} />
      <div>
        <ChangeUsernameForm
          name={dbUser?.name}
          surname={dbUser?.surname}
          id={dbUser?.id}
        />
      </div>
    </div>
  );
}
