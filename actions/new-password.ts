"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";

import { newPasswordSchema } from "@/validation/reset-password";
import { users } from "@/src/drizzle/db/schema";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// ✅ Client initialisation — matches your approved pattern
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

export const newPassword = async (
  values: z.infer<typeof newPasswordSchema>,
  token?: string | null
) => {
  if (!token) {
    return { error: "Missing token!" };
  }

  const validatedFields = newPasswordSchema.safeParse(values);
  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Password } = validatedFields.data;

  // 🔁 Token lookup (kept as-is per your current architecture)
  const tokenRes = await fetch(
    `https://pagepeddle.co.za/api/database/tokens/getPasswordResetTokenByToken?token=${token}`
  );
  const tokenInfo = await tokenRes.json();

  if (tokenInfo.success !== true) {
    console.error("Error:", tokenInfo.error);
    return { error: "Invalid token!" };
  }

  const existingToken = tokenInfo.data;

  if (!existingToken?.expires) {
    return { error: "Invalid token!" };
  }

  if (new Date(existingToken.expires) < new Date()) {
    return { error: "Token has expired!" };
  }

  const email = existingToken.email.toLowerCase();

  // ✅ User lookup via Drizzle + schema
  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1)
    .then((res) => res[0]);

  if (!existingUser) {
    return { error: "Email does not exist" };
  }

  const hashedPassword = await bcrypt.hash(Password, 10);

  // ✅ Password update via Drizzle
  await db
    .update(users)
    .set({ password: hashedPassword })
    .where(eq(users.id, existingUser.id));

  return { success: "Password updated" };
};
