"use server";

import { newBookCart } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const addToCart = async (bookId: string, userId: string) => {
  try {
    // --------------------
    // Add to wishlist
    // --------------------
    await db.insert(newBookCart).values({
      newBookId: bookId,
      userId,
    });

    return { success: true };
  } catch (error) {
    console.error("Error adding to Cart", error);
    return {
      error: "An error occurred while trying to add the book to the cart",
    };
  }
};
