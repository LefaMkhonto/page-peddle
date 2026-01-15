import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { books, newBooks } from "@/src/drizzle/db/schema";

export async function GET(request: Request) {
  // Initialize a new Postgres client & Drizzle instance per request (like your reference)
  const client = postgres(process.env.DATABASE_URL!, { prepare: false });
  const db = drizzle({ client });

  try {
    const Books = await db.select().from(newBooks);

    return NextResponse.json({ success: true, data: Books });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message ?? "Unknown error" },
      { status: 500 }
    );
  }
}
