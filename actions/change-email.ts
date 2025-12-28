"use server";

import * as z from "zod";
import { changeEmailsSchema } from "@/validation/emailChange";
import { generateVerificationToken } from "@/lib/tokens";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { users } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

export const changeEmail = async (
  values: z.infer<typeof changeEmailsSchema>,
  currentUserEmail: string
) => {
  const validatedFields = changeEmailsSchema.safeParse(values);

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Email } = validatedFields.data;

  // find current user
  const currentRows = await db
    .select()
    .from(users)
    .where(eq(users.email, currentUserEmail.toLowerCase()))
    .limit(1);
  const currentUser = currentRows[0];

  if (currentUser && currentUser.id) {
    // check existing user with new email
    const existingRows = await db
      .select()
      .from(users)
      .where(eq(users.email, Email.toLowerCase()))
      .limit(1);
    const existingUser = existingRows[0];

    if (existingUser) {
      return { error: "Email already in use!" };
    }

    // update email
    await db
      .update(users)
      .set({ email: Email.toLowerCase() })
      .where(eq(users.id, currentUser.id))
      .execute();

    const response = await fetch(
      `https://pagepeddle.co.za/api/database/tokens/generateVerificationToken?email=${Email.toLowerCase()}`
    );
    const info = await response.json();

    if (info.success != true) {
      console.error("Error:", info.error);
    }

    const verificationToken = info.data.token;

    // const verificationToken = await generateVerificationToken(values.Email);

    await fetch(`https://pagepeddle.co.za/api/emails/sendVerificationEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: verificationToken.token,
        email: Email.toLowerCase(),
      }),
    });

    return { success: "Confirmation email sent" };
  } else {
    return { error: "User not found!" };
  }
};
