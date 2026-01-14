import { NextResponse } from "next/server";
import { newBooks } from "@/src/drizzle/db/schema";
import { asc, eq, ilike, or, sql } from "drizzle-orm";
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
    const search = searchParams.get("search");
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const page = Math.max(parseInt(pageParam || "1", 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(limitParam || "24", 10) || 24, 1),
      100
    );
    const offset = (page - 1) * limit;

    const trimmed = (search || "").trim();
    const numericOnly = trimmed.replace(/[^0-9]/g, "");
    const maybeIsbn = Number(numericOnly);
    const isIsbn = Number.isFinite(maybeIsbn) && numericOnly.length >= 10;

    const whereClause = trimmed.length
      ? isIsbn
        ? or(ilike(newBooks.name, `%${trimmed}%`), eq(newBooks.isbn, maybeIsbn))
        : ilike(newBooks.name, `%${trimmed}%`)
      : undefined;

    let rows: Array<{
      id: string;
      name: string;
      authors: string[] | null;
      isbn: number | null;
      description: string | null;
      price: any;
      pictureUrls: string | null;
    }> = [];
    let countRows: Array<{ value: string }>[] | any = [];

    if (whereClause) {
      rows = await db
        .select({
          id: newBooks.id,
          name: newBooks.name,
          authors: newBooks.authors,
          isbn: newBooks.isbn,
          description: newBooks.description,
          price: newBooks.price,
          pictureUrls: newBooks.pictureUrls,
        })
        .from(newBooks)
        .where(whereClause)
        .orderBy(asc(newBooks.name))
        .limit(limit)
        .offset(offset);

      countRows = await db
        .select({ value: sql<string>`count(*)` })
        .from(newBooks)
        .where(whereClause);
    } else {
      rows = await db
        .select({
          id: newBooks.id,
          name: newBooks.name,
          authors: newBooks.authors,
          isbn: newBooks.isbn,
          description: newBooks.description,
          price: newBooks.price,
          pictureUrls: newBooks.pictureUrls,
        })
        .from(newBooks)
        .orderBy(asc(newBooks.name))
        .limit(limit)
        .offset(offset);

      countRows = await db
        .select({ value: sql<string>`count(*)` })
        .from(newBooks);
    }

    const total = Number(countRows?.[0]?.value || 0);
    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return NextResponse.json(
      {
        success: true,
        data: rows,
        page,
        limit,
        total,
        totalPages,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error(" error:", error.message);

    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
