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

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
const getRecord = cache(async (postId: string) => {
  const userRes = await fetch(
    `${baseUrl}/api/database/book/getBookById?bookId=${postId}`,
  );
  const bookData = await userRes.json();
  if (bookData.success != true) {
    console.error("Error:", bookData.error);
    return null;
  }
  const book = bookData.data;
  return book;
});

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const record = await getRecord(params.slug);
  return {
    title: `${record?.name} - Search`,
    description: record?.description,
  };
}

export default async function Page({ params }: { params: { slug: string } }) {
  const session = await getServerSession(authConfig);
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`,
  );
  const userData = await userRes.json();
  if (userData.success != true) {
    console.error("Error:", userData.error);
  }
  const dbUser = userData.data;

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

  const schoolid = record?.schoolId;
  const schoolRes = await fetch(
    `${baseUrl}/api/database/school/getSchoolById?schoolId=${schoolid}`,
  );
  const schoolData = await schoolRes.json();
  if (schoolData.success != true) {
    console.error("Error:", schoolData.error);
  }
  const school = schoolData.data;

  const userid = record.userId;
  const sellerRes = await fetch(
    `${baseUrl}/api/database/user/getUserById?userId=${userid}`,
  );
  const sellerData = await sellerRes.json();
  if (sellerData.success != true) {
    console.error("Error:", sellerData.error);
  }
  const seller = sellerData.data;

  const imageSrc = record?.pictureUrls && record.pictureUrls;

  return (
    <div className="flex flex-col justify-center min-h-screen items-center bg-white">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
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
