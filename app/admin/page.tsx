import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import Navbar from "@/components/common/Navbar";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { BookOpen, Package, Truck, CheckCircle } from "lucide-react";

export default async function AdminPage() {
  const session = await getServerSession(authConfig);

  if (!session) {
    return redirect("/login");
  }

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

  const adminSections = [
    {
      title: "New Textbook Stock",
      description: "View and manage inventory of new textbooks",
      href: "/admin/new-textbook-stock",
      icon: BookOpen,
      color: "text-blue-600",
      bgColor: "bg-blue-50",
    },
    {
      title: "Orders Received",
      description: "New orders waiting to be processed",
      href: "/admin/orders-recieved",
      icon: Package,
      color: "text-orange-600",
      bgColor: "bg-orange-50",
    },
    {
      title: "Orders Awaiting Delivery",
      description: "Orders ready to be sent out for delivery",
      href: "/admin/orders-awaiting-delivery",
      icon: Truck,
      color: "text-purple-600",
      bgColor: "bg-purple-50",
    },
    {
      title: "Completed Orders",
      description: "View all completed and delivered orders",
      href: "/admin/completed-orders",
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-50",
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <div className="container mx-auto py-10">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Manage your inventory, orders, and deliveries
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2">
          {adminSections.map((section) => {
            const Icon = section.icon;
            return (
              <Link key={section.href} href={section.href}>
                <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${section.bgColor}`}>
                        <Icon className={`h-6 w-6 ${section.color}`} />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-xl mb-2">
                          {section.title}
                        </CardTitle>
                        <CardDescription className="text-sm">
                          {section.description}
                        </CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="mt-8 p-6 bg-muted rounded-lg">
          <h2 className="text-lg font-semibold mb-2">Quick Stats</h2>
          <p className="text-sm text-muted-foreground">
            All tables support filtering, sorting, and pagination for easy data
            management.
          </p>
        </div>
      </div>
    </div>
  );
}
