"use server";

import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import SellBookDetails from "@/components/common/SellBookDetails";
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
  const imageSrc = record?.picture && record.picture[0]?.url;
  const order = await xata.db.orders
    .filter({
      book_id: record?.id,
    })
    .getFirst();
  const userid = order?.user_id;
  const buyer = userid ? await xata.db.nextauth_users.read(userid) : null;

  return (
    <div>
      <Navbar />
      <SellBookDetails
        sold={record?.sold}
        delivered={record?.delivered}
        userName={buyer?.email} //change to the name of the buyer which ill have to change in the database
        userEmail={buyer?.email}
        orderNumber={order?.orderNumber}
        imageSrc={imageSrc}
        sellerName={dbUser?.email} // change to the name of the seller
        sellerEmail={dbUser?.email}
        userID={dbUser?.id}
        postId={record?.id}
        name={record?.name}
        isbn={record?.isbn}
        price={record?.price}
        school={record?.school}
      />
    </div>
  );
}
