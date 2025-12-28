import { NextResponse } from "next/server";
import { friends } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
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
    const user1 = searchParams.get("user1");
    const user2 = searchParams.get("user2");

    if (!user1 && !user2) {
      return NextResponse.json(
        { success: false, error: "user1 and user2 is required" },
        { status: 400 }
      );
    }

    if (!user1 || !user2) {
      throw new Error("Both user IDs are required");
    }

    const companions = await db
      .select()
      .from(friends)
      .where(and(eq(friends.user1Id, user1), eq(friends.user2Id, user2)))
      .limit(1)
      .then((res) => res[0]);

    return NextResponse.json({ success: true, data: companions });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
