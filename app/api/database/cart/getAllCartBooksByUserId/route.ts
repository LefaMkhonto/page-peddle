import { NextResponse } from "next/server";
import { newBookCart, newBooks, users } from "@/src/drizzle/db/schema";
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
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { success: false, error: "userId is required" },
      { status: 400 },
    );
  }
  try {
    const cart = await db
      .select({
        cartId: newBookCart.id,
        userId: newBookCart.userId,
        // Keep both the cart's FK and the joined book id for convenience
        newBookId: newBookCart.newBookId,
        bookId: newBooks.id,
        bookName: newBooks.name,
        price: newBooks.price,
        isbn: newBooks.isbn,
        bookUrl: newBooks.pictureUrls,
        street: newBookCart.street,
        city: newBookCart.city,
        postalCode: newBookCart.postalCode,
        town: newBookCart.town,
        province: newBookCart.province,
      })
      .from(newBookCart)
      .innerJoin(newBooks, eq(newBookCart.newBookId, newBooks.id))
      .where(eq(newBookCart.userId, userId));

    return NextResponse.json({ success: true, data: cart });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
