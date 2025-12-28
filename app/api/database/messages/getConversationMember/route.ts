import { NextResponse } from "next/server";
import {
  conversationMembers,
  conversations,
  messages,
  users,
} from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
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
    const conversationId = searchParams.get("conversationId");
    const memberId = searchParams.get("memberId");

    if (!conversationId || !memberId) {
      return NextResponse.json(
        { success: false, error: "conversationId is required" },
        { status: 400 }
      );
    }

    const membership = await db
      .select()
      .from(conversationMembers)
      .where(
        and(
          eq(conversationMembers?.memberId, memberId),
          eq(conversationMembers?.conversationId, conversationId)
        )
      )
      .limit(1)
      .then((res) => res[0]);

    return NextResponse.json({ success: true, data: membership });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
