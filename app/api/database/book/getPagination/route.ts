import { NextResponse } from "next/server";
import { books } from "@/src/drizzle/db/schema";
import { eq, and, lt, gt } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

// Page size (same as Xata size: 1)
const PAGE_SIZE = 20;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const isbn = searchParams.get("isbn");
    const schoolId = searchParams.get("schoolId");

    // --------------------
    // Base filters
    // --------------------
    if (!isbn || !schoolId) {
      return NextResponse.json(
        { success: false, error: "isbn and schoolId are required" },
        { status: 400 }
      );
    }

    const filters = [
      eq(books.isbn, Number(isbn)),
      eq(books.schoolId, schoolId),
      eq(books.sold, false),
      eq(books.delivered, false),
    ];

    const results = await db
      .select()
      .from(books)
      .where(and(...filters))
      .orderBy(books.createdAt); // fetch one extra to detect next page

    return NextResponse.json({
      success: true,
      data: results,
    });
  } catch (error: any) {
    console.error("Pagination error:", error.message);

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
