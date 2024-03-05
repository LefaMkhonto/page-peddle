"use server";

import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import BoughtBookDetails from "@/components/common/BoughtBookDetails";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
const xata = getXataClient();

export default async function Page({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authConfig);
  const dbUser = await xata.db.nextauth_users
    .filter({
      email: session?.user?.email,
    })
    .getFirst();
  const record = await xata.db.Book.read(params.slug);

  return (
    <div>
      <Navbar />
      <BoughtBookDetails
        userID={dbUser?.id}
        bookID={record?.id}
        name={record?.name}
        isbn={record?.isbn}
        price={record?.price}
        school={record?.school}
      />
    </div>
  );
}
