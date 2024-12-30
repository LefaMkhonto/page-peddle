"use server";

import { resetSchema } from "@/validation/reset";
import * as z from "zod";
import { generatePasswordResetToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const reset = async (values: z.infer<typeof resetSchema>) => {
  const validatedFields = resetSchema.safeParse(values);
  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "";

  if (!validatedFields.success) {
    return {
      error: "Invalid email!",
    };
  }
  const { Email } = validatedFields.data;

  const existingUser = await xata.db.nextauth_users
    .filter({ email: values.Email })
    .getFirst();

  if (!existingUser) {
    return { error: "Email not found" };
  }

  const passwordResetToken = await generatePasswordResetToken(Email);

  await fetch(`${baseUrl}/api/sendPasswordResetEmail`, {
    method: "POST",
    body: JSON.stringify({
      email: values.Email,
      token: passwordResetToken,
    }),
  });

  return { success: "reset email sent" };
};
