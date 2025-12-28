import { NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { schools } from "@/src/drizzle/db/schema"; // adjust import path to your schema.ts if needed
import postgres from "postgres";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const schoolId = searchParams.get("schoolId");

    if (!schoolId) {
      return NextResponse.json(
        { success: false, error: "schoolId is required" },
        { status: 400 }
      );
    }

    // Disable prepare because Supabase uses transaction pooling
    const client = postgres(process.env.DATABASE_URL!, {
      prepare: false,
    });

    const db = drizzle({ client });

    const school = await db
      .select()
      .from(schools)
      .where(eq(schools.id, schoolId))
      .limit(1)
      .then((res) => res[0]);

    if (!school) {
      return NextResponse.json(
        { success: false, error: "School not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: school });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message ?? String(error) },
      { status: 500 }
    );
  }
}
