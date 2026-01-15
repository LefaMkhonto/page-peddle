"use server";

import { drizzle } from "drizzle-orm/postgres-js";
import { eq, inArray } from "drizzle-orm";
import { newBookOrders, newBooks, users } from "@/src/drizzle/db/schema"; // adjust path / names to match your schema.ts exports
import { cancelTransaction } from "@/src/graphql/mutations/cancel-or-refund-transaction";
import postgres from "postgres";

export const cancelTransactionNewBook = async (orderId: string | undefined) => {
  // Disable prepare because Supabase uses transaction pooling
  const client = postgres(process.env.DATABASE_URL!, {
    prepare: false,
  });

  const db = drizzle({ client });

  const order = orderId
    ? ((
        await db
          .select()
          .from(newBookOrders)
          .where(eq(newBookOrders.id, orderId))
      ).at(0) ?? null)
    : null;

  const userRow = order?.userId
    ? ((await db.select().from(users).where(eq(users.id, order.userId))).at(
        0
      ) ?? null)
    : null;
  // Group by newBookId and calculate quantities
  const groupedByBookId = (order?.newBookIds ?? []).reduce(
    (acc, item) => {
      const bookId = item as string;
      if (!acc[bookId]) {
        acc[bookId] = { quantity: 0, cartIds: [] };
      }
      acc[bookId].quantity += 1;
      acc[bookId].cartIds.push(item);
      return acc;
    },
    {} as Record<string, { quantity: number; cartIds: string[] }>
  );

  const books = await db
    .select()
    .from(newBooks)
    .where(inArray(newBooks.id, order?.newBookIds || []));

  // Calculate fees (delivery fee already includes payment processing fee)
  const subtotal = books.reduce(
    (sum: number, book) =>
      sum + Number(book.price) * (groupedByBookId[book.id]?.quantity ?? 1),
    0
  );
  const deliveryFee = Number(order?.deliveryFee ?? 0);
  const transactionFee = 11.5;
  const total = subtotal + deliveryFee + transactionFee;

  try {
    await cancelTransaction({
      id: order?.tradesafeTransactionToken,
      comment: "Order canceled by buyer",
    });
  } catch (error) {
    console.error("Error canceling transaction:", error);
    return { error: true };
  }

  await fetch(
    `https://pagepeddle.co.za/api/emails/cancelNewBookTransactionBuyer`,
    {
      method: "POST",
      body: JSON.stringify({
        buyerName: userRow?.name,
        orderNumber: order?.id,
        books: books.map((book) => ({
          isbn: book.isbn,
          title: book.name,
          imageUrl: book.pictureUrls,
          price: book.price,
          quantity: groupedByBookId[book.id]?.quantity ?? 1,
        })),
        subtotal: subtotal,
        deliveryFee: deliveryFee,
        transactionFee: transactionFee,
        total: total,
        orderId: order?.id,
        email: userRow?.email,
      }),
    }
  );

  if (orderId) {
    await db.delete(newBookOrders).where(eq(newBookOrders.id, orderId));
  }

  return {
    success: true,
  };
};
