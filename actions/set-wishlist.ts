"use server";

import { wishlist } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const setWishlist = async (
  wishlistId: string,
  bookId: string,
  wishlister: string
) => {
  try {
    // --------------------
    // Check existing wishlist entry
    // --------------------
    const [existingWishlist] = await db
      .select()
      .from(wishlist)
      .where(
        and(eq(wishlist.bookId, bookId), eq(wishlist.wishlisterId, wishlister))
      )
      .limit(1);

    // --------------------
    // Remove from wishlist
    // --------------------
    if (existingWishlist) {
      await db.delete(wishlist).where(eq(wishlist.id, existingWishlist.id));

      return { fill: false };
    }

    // --------------------
    // Add to wishlist
    // --------------------
    await db.insert(wishlist).values({
      bookId,
      wishlisterId: wishlister,
    });

    return { fill: true };
  } catch (error) {
    console.error("Error toggling wishlist:", error);
    return { error: "An error occurred while updating the wishlist" };
  }
};
