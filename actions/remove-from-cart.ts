"use server";

import { newBookCart } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const removeFromCart = async (cartId: string) => {
  try {
    // --------------------
    // Remove from cart
    // --------------------
    await db.delete(newBookCart).where(eq(newBookCart.id, cartId));

    return { success: true };
  } catch (error) {
    console.error("Error removing from Cart", error);
    return {
      error: "An error occurred while trying to remove the book from the cart",
    };
  }
};
