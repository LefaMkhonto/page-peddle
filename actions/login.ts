"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";

import { loginSchema } from "@/validation/login";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq } from "drizzle-orm";
import { users } from "@/src/drizzle/db/schema";

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

export const validateLogin = async (values: z.infer<typeof loginSchema>) => {
  const validatedFields = loginSchema.safeParse(values);
  if (!validatedFields.success) {
    return { error: "Validation failed" };
  }

  const { Email, Password } = validatedFields.data;
  const email = Email.toLowerCase();

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    return { error: "Account does not exist" };
  }

  // Email not verified
  if (!user.emailVerified) {
    const response = await fetch(
      `https://pagepeddle.co.za/api/database/tokens/generateVerificationToken?email=${email}`
    );

    const info = await response.json();
    if (info.success !== true) {
      console.error("Error:", info.error);
      return { error: "Failed to generate verification token" };
    }

    await fetch(`https://pagepeddle.co.za/api/emails/sendVerificationEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: info.data.token,
        email,
      }),
    });

    return { success: "Confirmation email sent" };
  }

  // Password check
  if (!user.password) {
    return { error: "Invalid credentials" };
  }

  const passwordsMatch = await bcrypt.compare(Password, user.password);

  if (!passwordsMatch) {
    return { error: "Invalid credentials" };
  }

  // First-time login logic
  if (user.firstTime === true) {
    await fetch(`https://pagepeddle.co.za/api/emails/welcome`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email,
        firstName: user.name,
      }),
    });

    await db
      .update(users)
      .set({ firstTime: false })
      .where(eq(users.id, user.id));
  }

  return {
    success: true,
    email,
    password: user.password,
  };
};
