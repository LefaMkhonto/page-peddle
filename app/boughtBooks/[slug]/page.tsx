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
    <div>
      <Navbar />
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
  );
}
