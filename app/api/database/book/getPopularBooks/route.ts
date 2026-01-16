import { NextResponse } from "next/server";
import { desc, eq, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { books } from "@/src/drizzle/db/schema";

export async function GET(request: Request) {
  // Initialize a new Postgres client & Drizzle instance per request (like your reference)
  const client = postgres(process.env.DATABASE_URL!, { prepare: false });
  const db = drizzle({ client });

  try {
    // get top 8 books by createdAt desc
    const popularBooks = await db
      .select()
      .from(books)
      .where(eq(books.sold, false))
      .orderBy(desc(books.createdAt))
      .limit(8);

    return NextResponse.json({ success: true, data: popularBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
