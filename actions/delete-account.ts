"use server";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, inArray } from "drizzle-orm";
import { users, books, orders } from "@/src/drizzle/db/schema";

const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

export const deleteAccount = async (email: string) => {
  try {
    const user = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1)
      .then((res) => res[0]);

    if (!user) {
      return { error: "User not found" };
    }

    // Fetch all books associated with the user
    const userBooks = await db
      .select()
      .from(books)
      .where(eq(books.userId, user.id));

    if (userBooks.length > 0) {
      const bookIds = userBooks.map((b) => b.id);
      await db.delete(books).where(inArray(books.id, bookIds));
    }

    // Fetch all orders associated with the user
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, user.id));

    if (userOrders.length > 0) {
      const orderIds = userOrders.map((o) => o.id);

      // Update the book's sold status to false before deleting the orders
      for (const ord of userOrders) {
        if (ord.bookId) {
          await db
            .update(books)
            .set({ sold: false })
            .where(eq(books.id, ord.bookId));
        }
      }

      await db.delete(orders).where(inArray(orders.id, orderIds));
    }

    // Delete the user
    await db.delete(users).where(eq(users.id, user.id));

    return { success: "Account and all associated books deleted" };
  } catch (error) {
    console.error("Error deleting account:", error);
    return { error: "An error occurred while deleting the account" };
  }
};
