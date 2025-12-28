"use server";

import * as z from "zod";
import { resetSchema } from "@/validation/reset";
import { v4 as uuidv4 } from "uuid";
import { addMinutes } from "date-fns";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { users, passwordResetTokens } from "@/src/drizzle/db/schema";

// --------------------
// Initialize Drizzle
// --------------------
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const reset = async (values: z.infer<typeof resetSchema>) => {
  const validatedFields = resetSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid email!" };
  }

  const email = validatedFields.data.Email.toLowerCase();

  // --------------------
  // Fetch user from Drizzle
  // --------------------
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)
    .then((res) => res[0]);

  if (!existingUser) {
    return { error: "Email not found" };
  }

  // --------------------
  // Generate a new token
  // --------------------
  const token = uuidv4();
  const expires = addMinutes(new Date(), 15); // expires in 15 minutes

  await db
    .insert(passwordResetTokens)
    .values({
      token: token.toString(),
      email: email,
      expires: expires.toISOString(), // store as string if schema expects string
      createdAt: new Date().toISOString(),
    })
    .returning()
    .execute();

  // --------------------
  // Send password reset email
  // --------------------
  try {
    await fetch(
      `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/api/emails/sendPasswordResetEmail`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          token,
        }),
      }
    );
  } catch (err) {
    console.error("Error sending password reset email:", err);
    return { error: "Failed to send email" };
  }

  return { success: "Reset email sent" };
};
