"use server";

import { getXataClient } from "@/src/xata";
import { cancelTransaction } from "@/src/graphql/mutations/cancel-or-refund-transaction";
const xata = getXataClient();

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const cancelRemoveBook = async (
  transactionId: string | null | undefined,
  status: boolean,
  delivered: boolean,
  postId: string | null | undefined,
  imageSrc: string | null | undefined,
  isbn: number | null | undefined,
  school: string | null | undefined,
  userEmail: string | null | undefined,
  sellerEmail: string | null | undefined,
  sellerName: string | null | undefined,
  userName: string | null | undefined,
  orderNumber: string | undefined | null,
  name: string | null | undefined,
  orderId: string | undefined
) => {
  if (status === false && delivered === false) {
    if (postId != undefined) {
      const remove = await xata.db.Book.delete(postId);
    }
    await fetch(`https://pagepeddle.co.za/api/emails/removeBook`, {
      method: "POST",
      body: JSON.stringify({
        sellerName: sellerName,
        imagesrc: imageSrc,
        email: sellerEmail,
        Isbn: isbn,
        school: school,
        title: name,
      }),
    });
  } else if (status === true && delivered === false) {
    const order = orderId ? await xata.db.orders.read(orderId) : null;
    let cancelTransactionResult;
    try {
      cancelTransactionResult = (await cancelTransaction({
        id: order?.tradesafe_transaction_token,
        comment: "Order canceled by seller",
      })) as {
        cancelTransaction: { id: string };
      };
      console.log("Transaction canceled:", cancelTransactionResult);
    } catch (error) {
      console.error("Error creating transaction:", error);
      return { error: true };
    }
    await fetch(`https://pagepeddle.co.za/api/emails/cancelTransactionBuyer`, {
      //update to right email
      method: "POST",
      body: JSON.stringify({
        buyerName: userName,
        orderNumber: orderNumber,
        imagesrc: imageSrc,
        email: userEmail,
        Isbn: isbn,
        school: school,
        title: name,
      }),
    });

    await fetch(`https://pagepeddle.co.za/api/emails/cancelTransactionSeller`, {
      //update to right email
      method: "POST",
      body: JSON.stringify({
        sellerName: sellerName,
        imagesrc: imageSrc,
        email: sellerEmail,
        Isbn: isbn,
        school: school,
        title: name,
      }),
    });
    if (postId != undefined) {
      const update = await xata.db.Book.update(postId, {
        sold: false,
      });
    }
    if (orderId != undefined) {
      const deleteOrder = await xata.db.orders.delete(orderId);
    }
  }
  return {
    success: true,
  };
};
