import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import SellBookDetails from "@/components/common/SellBookDetails";
import { getServerSession } from "next-auth";
import { authConfig } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { signOut } from "next-auth/react";
import Footer from "@/components/common/Footer";
import { cache } from "react";
import { Metadata } from "next";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
const getRecord = cache(async (postId: string) => {
  const userRes = await fetch(
    `${baseUrl}/api/database/book/getBookById?bookId=${postId}`
  );
  const bookData = await userRes.json();
  if (bookData.success != true) {
    console.error("Error:", bookData.error);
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
    title: `${record?.name} - Uploaded books`,
    description: record?.description,
  };
}

export default async function Page({ params }: { params: { slug: string } }) {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const session = await getServerSession(authConfig);
  const userRes = await fetch(
    `${baseUrl}/api/database/user/getUserByEmail?email=${session?.user?.email}`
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

  const imageSrc = record?.pictureUrls && record.pictureUrls;

  const orderRes = await fetch(
    `${baseUrl}/api/database/orders/getOrderByBookId?bookId=${record?.id}`
  );
  const orderData = await orderRes.json();
  if (orderData.success != true) {
    console.error("Error:", orderData.error);
  }
  const order = orderData.data;

  const userid = order?.userId;

  const buyerRes = await fetch(
    `${baseUrl}/api/database/user/getUserById?userId=${userid}`
  );
  const buyerData = await buyerRes.json();
  if (buyerData.success != true) {
    console.error("Error:", buyerData.error);
  }
  const buyer = buyerData.data;

  const schoolid = record?.schoolId;
  const schoolRes = await fetch(
    `${baseUrl}/api/database/school/getSchoolById?schoolId=${schoolid}`
  );
  const schoolData = await schoolRes.json();
  if (schoolData.success != true) {
    console.error("Error:", schoolData.error);
  }
  const school = schoolData.data;

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-white">
      <Navbar session={session} admin={dbUser?.admin} userId={dbUser?.id} />
      <div>
        <SellBookDetails
          sold={record?.sold}
          delivered={record?.delivered}
          userName={buyer?.name}
          userEmail={buyer?.email}
          orderNumber={order?.orderNumber}
          imageSrc={imageSrc}
          sellerName={dbUser?.name}
          sellerEmail={dbUser?.email}
          userID={dbUser?.id}
          postId={record?.id}
          name={record?.name}
          isbn={record?.isbn}
          price={record?.price}
          school={school?.label}
          orderId={order?.id}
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
