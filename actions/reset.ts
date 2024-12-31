"use server";

import { resetSchema } from "@/validation/reset";
import * as z from "zod";
import { generatePasswordResetToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const reset = async (values: z.infer<typeof resetSchema>) => {
  const validatedFields = resetSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      error: "Invalid email!",
    };
  }
  const { Email } = validatedFields.data;

  const existingUser = await xata.db.nextauth_users
    .filter({ email: values.Email.toLowerCase() })
    .getFirst();

  if (!existingUser) {
    return { error: "Email not found" };
  }

  const passwordResetToken = await generatePasswordResetToken(Email);

  await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL}/api/sendPasswordResetEmail`,
    {
      method: "POST",
      body: JSON.stringify({
        email: values.Email.toLowerCase(),
        token: passwordResetToken,
      }),
    }
  );

  return { success: "reset email sent" };
};
