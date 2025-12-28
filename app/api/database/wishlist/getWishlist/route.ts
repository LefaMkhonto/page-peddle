import { NextResponse } from "next/server";
import { wishlist, books } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userID = searchParams.get("userID");

    if (!userID) {
      return NextResponse.json(
        { success: false, error: "userID is required" },
        { status: 400 }
      );
    }

    // 1. Get wishlist entries
    const wishlistItems = await db
      .select()
      .from(wishlist)
      .where(eq(wishlist.wishlisterId, userID));

    // 2. Fetch books sequentially (no Promise.all)
    const wishedBooks = [];

    for (const item of wishlistItems) {
      if (!item.bookId) continue;

      const book = await db
        .select()
        .from(books)
        .where(eq(books.id, item.bookId))
        .limit(1)
        .then((res) => res[0]);

      if (book) {
        wishedBooks.push(book);
      }
    }

    return NextResponse.json({ success: true, data: wishedBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
