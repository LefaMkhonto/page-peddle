"use server";

import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { orders, books } from "@/src/drizzle/db/schema"; // adjust path / names to match your schema.ts exports
import { cancelTransaction } from "@/src/graphql/mutations/cancel-or-refund-transaction";
import postgres from "postgres";

export const cancelTransactionBook = async (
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
  // Disable prepare because Supabase uses transaction pooling
  const client = postgres(process.env.DATABASE_URL!, {
    prepare: false,
  });

  const db = drizzle({ client });

  const order = orderId
    ? ((await db.select().from(orders).where(eq(orders.id, orderId))).at(0) ??
      null)
    : null;

  try {
    await cancelTransaction({
      id: order?.tradesafeTransactionToken,
      comment: "Order canceled by buyer",
    });
  } catch (error) {
    console.error("Error canceling transaction:", error);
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

  if (postId) {
    await db
      .update(books)
      .set({ sold: false })
      .where(eq((books as any).id, postId)); // cast if necessary to satisfy TS depending on your schema typings
  }

  if (orderId) {
    await db.delete(orders).where(eq(orders.id, orderId));
  }

  return {
    success: true,
  };
};
