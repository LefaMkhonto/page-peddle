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
  const schoolid = record?.school_id;
  const school = schoolid ? await xata.db.Schools.read(schoolid) : null;

  return (
    <div>
      <Navbar />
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
  );
}
