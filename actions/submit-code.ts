"use server";

import { getXataClient } from "@/src/xata";
import { getTransaction } from "@/src/graphql/queries/get-transaction";
import { allocationAcceptDelivery } from "@/src/graphql/mutations/allocation-accept-delivery";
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
    // confirm that transaction is completed here after checking the things have been sent
    let TransactionResults;
    try {
      try {
        if (!order?.tradesafe_transaction_token) {
          throw new Error("transactionID is required and must be a string.");
        }
        TransactionResults = (await getTransaction({
          id: order?.tradesafe_transaction_token,
        })) as {
          transaction: {
            id: string;
            parties: Array<any>;
            title: string;
            description: string;
            allocations: Array<any>;
          };
        };
      } catch (error) {
        console.error("Error creating transaction:", error);
        return { error: true };
      }
      await allocationAcceptDelivery({
        id: TransactionResults?.transaction?.allocations[0].id,
      });
    } catch (error) {
      console.error("Error starting delivery:", error);
      return { error: true };
    }

    await fetch(`https://pagepeddle.co.za/api/emails/deliveredBook`, {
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
    });
    await fetch(`https://pagepeddle.co.za/api/emails/soldBook`, {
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
