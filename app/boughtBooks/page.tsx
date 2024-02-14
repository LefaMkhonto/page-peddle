"use server";

import { getXataClient } from "@/src/xata";
import BoughtBooksInfo from "@/components/common/BoughtBooksInfo";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
const xata = getXataClient();

export default async function Page() {
  const session = await getServerSession(authConfig);
  return (
    <div>
      <BoughtBooksInfo email={session?.user?.email} />
    </div>
  );
}
