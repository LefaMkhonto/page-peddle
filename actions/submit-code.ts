"use server";

import { getTransaction } from "@/src/graphql/queries/get-transaction";
import { allocationAcceptDelivery } from "@/src/graphql/mutations/allocation-accept-delivery";
import { users, books, orders } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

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
  if (!postId || !sellerEmail || !userEmail) {
    return { error: true, message: "Missing required data." };
  }

  // Fetch order
  const order = await db
    .select()
    .from(orders)
    .where(eq(orders.bookId, postId))
    .limit(1)
    .then((res) => res[0]);

  if (!order || order.orderNumber !== Code) {
    return { error: true, message: "Invalid order code." };
  }

  // Fetch seller
  const seller = await db
    .select()
    .from(users)
    .where(eq(users.email, sellerEmail))
    .limit(1)
    .then((res) => res[0]);
  // Mark book as delivered
  await db.update(books).set({ delivered: true }).where(eq(books.id, postId));

  // Increment seller sales count
  if (seller) {
    await db
      .update(users)
      .set({ number_of_sales: (seller.number_of_sales || 0) + 1 })
      .where(eq(users.id, seller.id));
  }

  // Handle TradeSafe transaction
  if (!order.tradesafeTransactionToken) {
    return { error: true, message: "Transaction token missing." };
  }

  let transactionResults;
  try {
    transactionResults = (await getTransaction({
      id: order.tradesafeTransactionToken,
    })) as {
      transaction: {
        id: string;
        allocations: Array<{ id: string }>;
      };
    };

    if (!transactionResults?.transaction?.allocations?.length) {
      throw new Error("No allocations found.");
    }

    await allocationAcceptDelivery({
      id: transactionResults.transaction.allocations[0].id,
    });
  } catch (error) {
    console.error("Error confirming TradeSafe transaction:", error);
    return { error: true, message: "Transaction failed." };
  }

  // Send emails
  const emailPayload = {
    buyerName: userName,
    orderNumber: order.orderNumber,
    imagesrc: imageSrc,
    Isbn: isbn,
    school: school,
    sellerName: sellerName,
    title: name,
    bookID: postId,
  };

  await Promise.all([
    fetch(`https://pagepeddle.co.za/api/emails/deliveredBook`, {
      method: "POST",
      body: JSON.stringify({ ...emailPayload, email: userEmail }),
    }),
    fetch(`https://pagepeddle.co.za/api/emails/soldBook`, {
      method: "POST",
      body: JSON.stringify({ ...emailPayload, email: sellerEmail }),
    }),
  ]);

  return { success: true };
};
