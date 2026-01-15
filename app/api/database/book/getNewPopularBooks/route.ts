import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { newBooks } from "@/src/drizzle/db/schema";

export async function GET(request: Request) {
  const client = postgres(process.env.DATABASE_URL!, { prepare: false });
  const db = drizzle({ client });

  try {
    const popularNewBooks = await db
      .select({
        id: newBooks.id,
        name: newBooks.name,
        authors: newBooks.authors,
        isbn: newBooks.isbn,
        description: newBooks.description,
        price: newBooks.price,
        pictureUrls: newBooks.pictureUrls,
        orders: newBooks.orders,
      })
      .from(newBooks)
      .orderBy(desc(newBooks.orders), desc(newBooks.createdAt))
      .limit(20);

    return NextResponse.json({ success: true, data: popularNewBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
