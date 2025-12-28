"use server";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";

import { users, verificationTokens } from "@/src/drizzle/db/schema";

// --------------------
// Database Client
// --------------------

// Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

export const newVerification = async (token: string) => {
  // --------------------
  // Fetch verification token
  // --------------------

  const [existingToken] = await db
    .select()
    .from(verificationTokens)
    .where(eq(verificationTokens.token, token))
    .limit(1);

  if (!existingToken) {
    return { error: "Token does not exist!" };
  }

  if (!existingToken.expires) {
    return { error: "Token expiry date is invalid" };
  }

  if (new Date(existingToken.expires) < new Date()) {
    return { error: "Token has expired" };
  }

  const email = existingToken.identifier.toLowerCase();

  // --------------------
  // Find user
  // --------------------

  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)
    .then((res) => res[0]);

  if (!existingUser) {
    return { error: "Email does not exist" };
  }

  // --------------------
  // Verify user
  // --------------------

  await db
    .update(users)
    .set({
      emailVerified: new Date().toISOString(), // ✅ FIX
      email,
    })
    .where(eq(users.id, existingUser.id));

  // --------------------
  // Delete verification token
  // --------------------

  await db
    .delete(verificationTokens)
    .where(eq(verificationTokens.id, existingToken.id));

  return { success: "Email verified" };
};
