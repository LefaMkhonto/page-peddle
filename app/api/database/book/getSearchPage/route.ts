import { NextResponse } from "next/server";
import { books } from "@/src/drizzle/db/schema";
import { eq, and, gt, lt, desc, asc } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------
// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

// Same behavior as Xata pagination size
const PAGE_SIZE = 1;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const isbn = searchParams.get("isbn");
    const schoolId = searchParams.get("schoolId");
    const pageCursor = searchParams.get("pageCursor"); // ISO string
    const direction = searchParams.get("direction"); // next | previous

    if (!isbn || !schoolId) {
      return NextResponse.json(
        { success: false, error: "isbn and schoolId is required" },
        { status: 400 }
      );
    }

    // --------------------
    // Base filters
    // --------------------

    const filters = [
      eq(books.isbn, Number(isbn)),
      eq(books.schoolId, schoolId),
      eq(books.sold, false),
      eq(books.delivered, false),
    ];

    // --------------------
    // Cursor logic
    // --------------------

    let orderBy = asc(books.createdAt);

    if (pageCursor) {
      if (direction === "next") {
        filters.push(gt(books.createdAt, pageCursor));
        orderBy = asc(books.createdAt);
      }

      if (direction === "previous") {
        filters.push(lt(books.createdAt, pageCursor));
        orderBy = desc(books.createdAt);
      }
    }

    // --------------------
    // Query
    // --------------------

    const rows = await db
      .select()
      .from(books)
      .where(and(...filters))
      .orderBy(orderBy)
      .limit(PAGE_SIZE + 1); // fetch extra row to detect "more"

    // --------------------
    // Normalize order for previous page
    // --------------------

    const normalized = direction === "previous" ? rows.reverse() : rows;

    const hasMore = normalized.length > PAGE_SIZE;
    const data = hasMore ? normalized.slice(0, PAGE_SIZE) : normalized;

    const nextCursor =
      hasMore && data.length ? data[data.length - 1].createdAt : null;

    // --------------------
    // Response (Xata-like)
    // --------------------

    return NextResponse.json({
      success: true,
      data,
      pageInfo: {
        nextCursor,
        hasMore,
      },
    });
  } catch (error: any) {
    console.error("Pagination error:", error.message);

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
