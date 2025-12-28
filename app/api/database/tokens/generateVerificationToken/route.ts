import { NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { verificationTokens } from "@/src/drizzle/db/schema";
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
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    const token = uuidv4();
    const expires = new Date(new Date().getTime() + 3600 * 1000);

    const response = await fetch(
      `${baseUrl}/api/database/tokens/getVerificationTokenByEmail?email=${email.toLowerCase()}`
    );
    const info = await response.json();

    if (info.success != true) {
      console.error("Error:", info.error);
    }

    const existingToken = info.data;

    if (existingToken) {
      await db
        .delete(verificationTokens)
        .where(eq(verificationTokens.id, existingToken.id));
    }

    const verificationToken = await db.insert(verificationTokens).values({
      identifier: email,
      token: token,
      expires: expires.toISOString(),
    });

    return NextResponse.json({ success: true, data: verificationToken });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
