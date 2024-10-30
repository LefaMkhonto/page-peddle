"use server";

import { getXataClient } from "@/src/xata";
import Navbar from "@/components/common/Navbar";
import BookInformation from "@/components/common/BookInformation";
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
  const schoolid = record?.school_id;
  const school = schoolid ? await xata.db.Schools.read(schoolid) : null;
  const userid = record?.user_id;
  const seller = userid ? await xata.db.nextauth_users.read(userid) : null;

  const imageSrc = record?.picture && record.picture[0]?.url;
  return (
    <div>
      <Navbar />
      <BookInformation
        userID={dbUser?.id}
        bookID={record?.id}
        name={record?.name}
        isbn={record?.isbn}
        price={record?.price}
        school={school?.label}
        userName={session?.user?.email}
        imageSrc={imageSrc}
        sellerName={seller?.name}
        sellerEmail={seller?.email}
        userEmail={session?.user?.email}
        authors={record?.authors}
        description={record?.description}
        condition={record?.condition}
      />
    </div>
  );
}
