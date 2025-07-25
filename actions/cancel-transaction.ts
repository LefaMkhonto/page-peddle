"use server";

import { getXataClient } from "@/src/xata";
import { useRouter } from "next/navigation";
const xata = getXataClient();
const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const cancelTransaction = async (
  orderNumber: string | null | undefined,
  sellerEmail: string | null | undefined,
  sellerName: string | null | undefined,
  userName: string | null | undefined,
  orderId: string | undefined,
  postId: string | undefined,
  imageSrc: string | null | undefined,
  userEmail: string | null | undefined,
  isbn: number | null | undefined,
  school: string | null | undefined,
  name: string | null | undefined
) => {
  await fetch(`https://pagepeddle.co.za/api/emails/cancelTransactionBuyer`, {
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

  return {
    success: true,
  };
};
