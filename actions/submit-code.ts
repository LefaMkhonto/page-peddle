"use server";

import { getXataClient } from "@/src/xata";
import gen from "@codedipper/random-code";
const xata = getXataClient();

export const submitCode = async (
  Code: string,
  postId: string | null | undefined,
  imageSrc: string | null | undefined,
  isbn: number | null | undefined,
  school: string | null | undefined,
  userEmail: string | null | undefined,
  sellerEmail: string | null | undefined,
  sellerName: string | null | undefined,
  userName: string | null | undefined,
  name: string | null | undefined
) => {
  const order = await xata.db.orders
    .filter({
      book_id: postId,
    })
    .getFirst();

  const seller = await xata.db.nextauth_users
    .filter({
      email: sellerEmail,
    })
    .getFirst();

  if (order?.orderNumber === Code) {
    if (postId != undefined) {
      const update = await xata.db.Book.update(postId, {
        delivered: true,
      });
      if (seller) {
        const updateSales = await xata.db.nextauth_users.update(seller?.id, {
          number_of_sales: seller?.number_of_sales + 1,
        });
      }
    }
    await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/emails/deliveredBook`,
      {
        method: "POST",
        body: JSON.stringify({
          buyerName: userName,
          orderNumber: order?.orderNumber,
          imagesrc: imageSrc,
          email: userEmail, // need to test this out when I get time.
          Isbn: isbn,
          school: school,
          sellerName: sellerName,
          title: name,
          bookID: postId,
        }),
      }
    );
    await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/emails/soldBook`, {
      method: "POST",
      body: JSON.stringify({
        buyerName: userName,
        orderNumber: order?.orderNumber,
        imagesrc: imageSrc,
        email: sellerEmail, // need to test this out when I get time.
        Isbn: isbn,
        school: school,
        sellerName: sellerName,
        title: name,
        bookID: postId,
      }),
    });
    return {
      success: true,
    };
  } else {
    return {
      error: true,
    };
  }
};
