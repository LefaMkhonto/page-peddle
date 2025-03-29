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

  const validatedFields = newPasswordSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Password } = validatedFields.data;

  const existingToken = await getPasswordResetTokenByToken(token);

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

  const existingUser = await xata.db.nextauth_users
    .filter({
      email: existingToken.email?.toLowerCase(),
    })
    .getFirst();

  if (!existingUser) {
    return { error: "Email does not exist" };
  }

  const hashedPassword = await bcrypt.hash(Password, 10);

  await xata.db.nextauth_users.update(existingUser.id, {
    password: hashedPassword,
  });

  return { success: "Password updated" };
};
