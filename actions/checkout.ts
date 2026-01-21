"use server";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, and } from "drizzle-orm";
import { books, users, orders } from "@/src/drizzle/db/schema";
import { createTransaction } from "@/src/graphql/mutations/create-transaction";
import { checkoutLink } from "@/src/graphql/mutations/create-checkout-link";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

export const checkout = async (
  total: number | null,
  userID: string | null,
  sellerID: string | null | undefined,
  bookID: string | undefined,
) => {
  // Initialize client each call (similar to change-username.ts)
  const client = postgres(process.env.DATABASE_URL!, { prepare: false });
  const db = drizzle({ client });

  try {
    // Check if the user already submitted the book
    const existingBooks =
      userID && bookID
        ? await db
            .select()
            .from(books)
            .where(and(eq(books.userId, userID), eq(books.id, bookID)))
        : [];

    if (existingBooks.length !== 0) {
      return { submittedBooks: true };
    }
    // Check if the book has already been ordered
    const existingOrders = bookID
      ? await db.select().from(orders).where(eq(orders.bookId, bookID))
      : [];

    if (existingOrders.length !== 0) {
      return { error: true };
    }

    // Read the book
    const bookRows = bookID
      ? await db.select().from(books).where(eq(books.id, bookID))
      : [];
    const book = bookRows[0] ?? null;
    const bookPrice = book ? Number((book as any).price ?? 0) : 0;

    // Read buyer and seller
    const userRows = userID
      ? await db.select().from(users).where(eq(users.id, userID))
      : [];
    const user = userRows[0] ?? null;

    const sellerRows = sellerID
      ? await db.select().from(users).where(eq(users.id, sellerID))
      : [];
    const seller = sellerRows[0] ?? null;

    const agentFee = total && bookPrice ? total - bookPrice : 0;

    if (!user || !seller || agentFee < 0) {
      throw new Error("User or seller not found, or invalid agent fee.");
    }

    let transactionResult;
    try {
      transactionResult = (await createTransaction({
        title: book?.name || "No title available",
        description: book?.description || "No description available",
        value: total, // Assuming price is passed in total
        buyerToken: (user as any).tradesafeToken,
        sellerToken: (seller as any).tradesafeToken,
        agentToken: process.env.TRADESAFE_AGENT_TOKEN!,
        agentFee: agentFee,
      })) as { transactionCreate: { id: string } };
    } catch (error) {
      console.error("Error creating transaction:", error);
      return { error: true };
    }

    let checkoutLinkResult;
    try {
      checkoutLinkResult = (await checkoutLink({
        transactionId: transactionResult.transactionCreate.id,
      })) as { checkoutLink: string };
    } catch (error) {
      console.error("Error creating checkout link:", error);
      return { error: true };
    }

    return {
      success: true,
      checkoutLink: checkoutLinkResult.checkoutLink,
    };
  } finally {
    // close the postgres client connection
    try {
      await client.end();
    } catch (_) {
      // ignore
    }
  }
};
