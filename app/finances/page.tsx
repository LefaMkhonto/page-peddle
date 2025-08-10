import { Metadata } from "next";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
// import { getXataClient } from "@/src/xata";
import AccountDetails from "@/components/common/AccountDetails";
import { redirect } from "next/navigation";
import { signOut } from "next-auth/react";
import Navbar from "@/components/common/Navbar";
import Link from "next/link";
import Footer from "@/components/common/Footer";
import { ChevronLeftCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getClientToken } from "@/src/graphql/queries/get-client-token";
import FinanceDetails from "@/components/common/Finances";

export const metadata: Metadata = {
  title: "Account Details",
};

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
type BankAccount = {
  accountNumber: string;
  accountType: string;
  bankName: string;
  branchCode: string;
};

type Token = {
  balance?: number | null | undefined;
  bankAccount?: BankAccount;
  // add other properties if needed
};

type ClientInfo = {
  token?: Token;
  // add other properties if needed
};

export default async function Page() {
  const session = await getServerSession(authConfig);
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`
  );
  const userData = await userRes.json();
  if (userData.success != true) {
    console.error("Error:", userData.error);
  }
  const dbUser = userData.data;

  let clientInfo: ClientInfo | null = null;
  try {
    clientInfo = (await getClientToken(dbUser?.tradesafe_token)) as ClientInfo;
    console.log("Delivery started:", clientInfo);
  } catch (error) {
    console.error("Error starting delivery:", error);
    return { error: true };
  }

  // If there's no session or no user, redirect to login
  if (!session || !session.user) {
    return redirect("/login");
  }

  // If the user is not found in the database (e.g., account deleted), redirect to a logout page
  if (!dbUser) {
    return redirect("/logout");
  }
  return (
    <div className="flex flex-col justify-center min-h-screen items-center bg-white">
      <Navbar session={session} />
      <div className="flex flex-col justify-center gap-y-5 mt-6 md:mt-12 mb-6 max-w-[700px]">
        <div className="flex items-center gap-4 max-w-[700px] w-full px-4  justify-between">
          <Link href={"/"}>
            <div className="flex-shrink-0">
              <ChevronLeftCircle
                className="w-15 h-15"
                strokeWidth={2}
                absoluteStrokeWidth={true}
              />
            </div>
          </Link>
          <h1 className="text-3xl font-extrabold flex-grow ">Finances</h1>
        </div>
        <div className="flex flex-col w-full items-center ">
          <FinanceDetails
            balance={clientInfo?.token?.balance ?? null}
            accountNumber={clientInfo?.token?.bankAccount?.accountNumber}
            accountType={clientInfo?.token?.bankAccount?.accountType}
            bankName={clientInfo?.token?.bankAccount?.bankName}
            branchCode={clientInfo?.token?.bankAccount?.branchCode}
            client_token={dbUser?.tradesafe_token}
          />
        </div>
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
