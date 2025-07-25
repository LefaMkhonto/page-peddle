"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { newPasswordSchema } from "@/validation/reset-password";
import { getPasswordResetTokenByToken } from "@/data/password-reset-token";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const newPassword = async (
  values: z.infer<typeof newPasswordSchema>,
  token?: string | null
) => {
  if (!token) {
    return { error: "Missing token!" };
  }
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const validatedFields = newPasswordSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Password } = validatedFields.data;

  const response = await fetch(
    `https://pagepeddle.co.za/api/database/tokens/getPasswordResetTokenByToken?token=${token}`
  );
  const info = await response.json();

  if (info.success != true) {
    console.error("Error:", info.error);
  }

  const existingToken = info.data;

  if (!existingToken) {
    return { error: "Invalid token!" };
  }

  if (!existingToken.expires) {
    return { error: "Token expiration date is missing!" };
  }

  const hasExpired = new Date(existingToken.expires) < new Date();

  if (hasExpired) {
    return { error: "Token has expired!" };
  }

  const res = await fetch(
    `https://pagepeddle.co.za/api/database/user/getUserByEmail?email=${existingToken.email.toLowerCase()}`
  );
  const data = await res.json();

  if (data.success != true) {
    console.error("Error:", data.error);
  }

  const existingUser = data.data;

  if (!existingUser) {
    return { error: "Email does not exist" };
  }

  const hashedPassword = await bcrypt.hash(Password, 10);

  await xata.db.nextauth_users.update(existingUser.id, {
    password: hashedPassword,
  });

  return { success: "Password updated" };
};
