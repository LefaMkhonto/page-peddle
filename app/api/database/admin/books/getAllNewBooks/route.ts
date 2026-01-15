import { NextResponse } from "next/server";
import { newBooks } from "@/src/drizzle/db/schema";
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
    const books = await db
      .select({
        id: newBooks.id,
        name: newBooks.name,
        isbn: newBooks.isbn,
        price: newBooks.price,
        stock: newBooks.stock,
        orders: newBooks.orders,
        authors: newBooks.authors,
        publisher: newBooks.publisher,
        createdAt: newBooks.createdAt,
      })
      .from(newBooks);

    if (!books) {
      return NextResponse.json(
        { success: false, error: "No books found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: books }, { status: 200 });
  } catch (error) {
    console.error("Error fetching new books:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch books" },
      { status: 500 }
    );
  }
}
