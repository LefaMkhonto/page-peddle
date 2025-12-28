"use server";

import { cancelTransaction } from "@/src/graphql/mutations/cancel-or-refund-transaction";
import { books, orders } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, {
  prepare: false,
});

const db = drizzle({ client });

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const cancelRemoveBook = async (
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
      await db.delete(books).where(eq(books.id, postId));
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
    const order =
      orderId != null
        ? ((
            await db
              .select()
              .from(orders)
              .where(eq(orders.id, orderId))
              .limit(1)
          )[0] ?? null)
        : null;

    let cancelTransactionResult;
    try {
      cancelTransactionResult = (await cancelTransaction({
        id: order?.tradesafeTransactionToken,
        comment: "Order canceled by seller",
      })) as {
        cancelTransaction: { id: string };
      };
    } catch (error) {
      console.error("Error creating transaction:", error);
      return { error: true };
    }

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
      await db.update(books).set({ sold: false }).where(eq(books.id, postId));
    }
    if (orderId != undefined) {
      await db.delete(orders).where(eq(orders.id, orderId));
    }
  }
  return {
    success: true,
  };
};
