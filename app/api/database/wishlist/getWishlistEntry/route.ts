import { NextResponse } from "next/server";
import { wishlist, books } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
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
    const bookId = searchParams.get("bookId");
    const wishlister = searchParams.get("wishlister");

    if (!bookId || !wishlister) {
      return NextResponse.json(
        { success: false, error: "bookId and wishlister is required" },
        { status: 400 }
      );
    }

    const wishlistEntry = await db
      .select()
      .from(wishlist)
      .where(
        and(eq(wishlist.bookId, bookId), eq(wishlist.wishlisterId, wishlister))
      )
      .limit(1)
      .then((res) => res[0]);

    return NextResponse.json({ success: true, data: wishlistEntry });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
