import { getServerSession } from "next-auth";
import { completedOrdersColumns, CompletedOrder } from "./columns";
import { DataTable } from "./data-table";
import { authConfig } from "@/lib/auth";
import Navbar from "@/components/common/Navbar";
import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronLeftCircle } from "lucide-react";

async function getData(): Promise<CompletedOrder[]> {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const session = await getServerSession(authConfig);

  if (!session) return redirect("/login");

  const res = await fetch(
    `${baseUrl}/api/database/admin/orders/getAllCompletedOrders`,
    { cache: "no-store" }
  );

  const data = await res.json();

  if (data.success !== true) {
    console.error("Error:", data.error);
    return [];
  }

  return data.data;
}

export default async function CompletedOrdersPage() {
  const session = await getServerSession(authConfig);
  if (!session) return redirect("/login");

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`
  );
  const userData = await userRes.json();
  if (userData.success != true) {
    console.error("Error:", userData.error);
  }
  const dbUser = userData.data;

  if (!dbUser?.admin) {
    return redirect("/");
  }

  const data = await getData();

  return (
    <div className="min-h-screen bg-white">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <div className="container mx-auto py-10">
        <div className="mb-6 flex items-center gap-3">
          <Link href="/admin" aria-label="Back to admin dashboard">
            <ChevronLeftCircle className="h-8 w-8 text-muted-foreground hover:text-foreground transition-colors" />
          </Link>
          <h1 className="text-3xl font-bold">Completed Orders</h1>
        </div>
        <DataTable
          columns={completedOrdersColumns}
          data={data}
          searchableColumns={[
            "userName",
            "userEmail",
            "bookTitles",
            "bookIsbns",
          ]}
        />
      </div>
    </div>
  );
}
