import { NextResponse } from "next/server";
import {
  conversationMembers,
  passwordResetTokens,
} from "@/src/drizzle/db/schema";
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
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    const verificationToken = await db
      .select()
      .from(passwordResetTokens)
      .where(eq(passwordResetTokens.email, email))
      .limit(1)
      .then((res) => res[0]);

    return NextResponse.json({
      success: true,
      data: verificationToken,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
