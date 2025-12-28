import { NextResponse } from "next/server";
import { orders, books, schools } from "@/src/drizzle/db/schema";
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
    const School = searchParams.get("School");

    if (!School) {
      return NextResponse.json(
        { success: false, error: "School is required" },
        { status: 400 }
      );
    }

    const school = await db
      .select()
      .from(schools)
      .where(eq(schools.value, School))
      .limit(1)
      .then((res) => res[0]);

    return NextResponse.json({ success: true, data: school });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
