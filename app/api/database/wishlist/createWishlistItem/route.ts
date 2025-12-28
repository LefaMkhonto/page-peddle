import { NextResponse } from "next/server";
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

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get("bookId");
    const wishlister = searchParams.get("wishlister");

    if (!bookId && !wishlister) {
      return NextResponse.json(
        { success: false, error: "bookId and wishlistId is required" },
        { status: 400 }
      );
    }

    const add = await db.insert(wishlist).values({
      bookId: bookId,
      wishlisterId: wishlister,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
