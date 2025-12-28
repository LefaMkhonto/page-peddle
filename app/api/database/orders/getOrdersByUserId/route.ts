import { NextResponse } from "next/server";
import { orders, books } from "@/src/drizzle/db/schema";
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
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId is required" },
        { status: 400 }
      );
    }

    // --------------------
    // 1. Get all orders for the user
    // --------------------
    const userOrders = await db
      .select()
      .from(orders)
      .where(eq(orders.userId, userId));

    // --------------------
    // 2. Fetch the books sequentially to avoid overloading
    // --------------------
    const userBooks = [];
    for (const order of userOrders) {
      if (order.bookId) {
        const book = await db
          .select()
          .from(books)
          .where(eq(books.id, order.bookId))
          .limit(1)
          .then((res) => res[0]);

        if (book) {
          userBooks.push(book);
        }
      }
    }

    return NextResponse.json({ success: true, data: userBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
