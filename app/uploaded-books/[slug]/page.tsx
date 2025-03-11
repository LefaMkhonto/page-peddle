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
    title: `${record?.name} - Uploaded books`,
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
  const userid = order?.user_id;
  const buyer = userid ? await xata.db.nextauth_users.read(userid) : null;
  const schoolid = record?.school_id;
  const school = schoolid ? await xata.db.Schools.read(schoolid) : null;

  return (
    <div className="flex flex-col justify-center items-center min-h-screen bg-white">
      <Navbar session={session} />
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
