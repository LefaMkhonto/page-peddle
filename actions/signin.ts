"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { signinSchema } from "@/validation/signin";
import { generateVerificationToken } from "@/lib/tokens";
import { createToken } from "@/src/graphql/mutations/create-client-token";

import { users, verificationTokens } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Supabase transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const signin = async (values: z.infer<typeof signinSchema>) => {
  const validatedFields = signinSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Email, Password, Name, Surname } = validatedFields.data;

  // --------------------
  // Check existing user
  // --------------------
  const [existingUser] = await db
    .select()
    .from(users)
    .where(eq(users.email, Email.toLowerCase()));

  if (existingUser) {
    return { error: "Email already in use!" };
  }

  // --------------------
  // Hash password
  // --------------------
  const hashedPassword = await bcrypt.hash(Password, 10);

  // --------------------
  // Create TradeSafe token
  // --------------------
  const createdToken = (await createToken({
    givenName: Name,
    familyName: Surname,
    email: Email.toLowerCase(),
  })) as { tokenCreate: { id: string } };

  const tradeSafeToken = createdToken.tokenCreate.id;

  // --------------------
  // Create user
  // --------------------
  const [createdUser] = await db
    .insert(users)
    .values({
      email: Email.toLowerCase(),
      password: hashedPassword,
      name: Name,
      surname: Surname,
      firstTime: true,
      tradesafeToken: tradeSafeToken,
    })
    .returning();

  // --------------------
  // Generate verification token
  // --------------------
  const verificationToken = await generateVerificationToken(
    Email.toLowerCase()
  );

  // --------------------
  // Send verification email
  // --------------------
  await fetch(`https://pagepeddle.co.za/api/emails/sendVerificationEmail`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      token: verificationToken.token,
      email: Email.toLowerCase(),
    }),
  });

  return { success: "Confirmation email sent" };
};
