import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import BookInformation from "@/components/common/BookInformation";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { useState } from "react";
import Footer from "@/components/common/Footer";
import { cache } from "react";
import { Metadata } from "next";
const xata = getXataClient();

const getRecord = cache(async (postId: string) => {
  const record = await xata.db.Book.read(postId);
  if (record?.sold === false) {
    return record;
  } else {
    return null;
  }
});

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const record = await getRecord(params.slug);
  return {
    title: `${record?.name} - Wishlist`,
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

  const schoolid = record?.school_id;
  const school = schoolid ? await xata.db.Schools.read(schoolid) : null;
  const userid = record?.user_id;
  const seller = userid ? await xata.db.nextauth_users.read(userid) : null;

  const imageSrc = record?.picture && record.picture[0]?.url;

  return (
    <div className="flex flex-col justify-center min-h-screen items-center bg-white">
      <Navbar session={session} />
      <div>
        <BookInformation
          userID={dbUser?.id}
          sellerID={seller?.id}
          bookID={record?.id}
          name={record?.name}
          isbn={record?.isbn}
          price={record?.price}
          school={school?.label}
          schoolValue={school?.value}
          userName={session?.user?.name}
          imageSrc={imageSrc}
          sellerName={seller?.name}
          sellerEmail={seller?.email}
          userEmail={dbUser?.email}
          authors={record?.authors}
          description={record?.description}
          condition={record?.condition}
          page="bookInfo"
        />
      </div>
      <div className="flex-grow"></div>
      <Footer />
    </div>
  );
}
