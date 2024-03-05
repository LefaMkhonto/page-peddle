"use server";

import { getXataClient } from "@/src/xata";
import SellBooksInfo from "@/components/common/SellBooksInfo";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
const xata = getXataClient();

export default async function Page() {
  const session = await getServerSession(authConfig);
  return (
    <div>
      <SellBooksInfo email={session?.user?.email} />
    </div>
  );
}
