import { NextResponse } from "next/server";
import { newBookOrders, newBooks } from "@/src/drizzle/db/schema";
import { eq, inArray } from "drizzle-orm";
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
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId is required" },
        { status: 400 }
      );
    }

    const orders = await db
      .select()
      .from(newBookOrders)
      .where(eq(newBookOrders.userId, userId));

    const ordersWithBooks = await Promise.all(
      orders.map(async (order) => {
        const books = await db
          .select({
            id: newBooks.id,
            isbn: newBooks.isbn,
            name: newBooks.name,
            price: newBooks.price,
            pictureUrls: newBooks.pictureUrls,
          })
          .from(newBooks)
          .where(inArray(newBooks.id, order.newBookIds || []));

        return {
          ...order,
          books,
        };
      })
    );

    return NextResponse.json({ success: true, data: ordersWithBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
