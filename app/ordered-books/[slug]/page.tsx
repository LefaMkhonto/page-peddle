"use server";

import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import BoughtBookDetails from "@/components/common/BoughtBookDetails";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { signOut } from "next-auth/react";
import Footer from "@/components/common/Footer";
import { cache } from "react";
import { Metadata } from "next";
const xata = getXataClient();

const getRecord = cache(async (postId: string) => {
  const record = await xata.db.Book.read(postId);
  return record;
});

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const record = await getRecord(params.slug);
  return {
    title: `${record?.name} - Ordered books`,
    description: record?.description,
  };
}

export default async function Page({ params }: { params: { slug: string } }) {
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
  const record = await getRecord(params.slug);

  if (!record) {
    notFound();
  }

  const imageSrc = record?.picture && record.picture[0]?.url;
  const order = await xata.db.orders
    .filter({
      book_id: record?.id,
    })
    .getFirst();
  const schoolid = record?.school_id;
  const school = schoolid ? await xata.db.Schools.read(schoolid) : null;
  const userid = record?.user_id;
  const seller = userid ? await xata.db.nextauth_users.read(userid) : null;

  console.log(record?.sold);

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-white">
      <Navbar session={session} />
      <div>
        <BoughtBookDetails
          sold={record?.sold}
          delivered={record?.delivered}
          userID={dbUser?.id}
          postId={record?.id}
          orderId={order?.id}
          name={record?.name}
          isbn={record?.isbn}
          price={record?.price}
          school={school?.label}
          userName={dbUser?.name}
          orderNumber={order?.orderNumber}
          userEmail={dbUser?.email}
          imageSrc={imageSrc}
          sellerEmail={seller?.email}
          sellerName={seller?.name}
          authors={record?.authors}
          description={record?.description}
          condition={record?.condition}
        />
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
