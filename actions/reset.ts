"use server";

import { resetSchema } from "@/validation/reset";
import * as z from "zod";
import { generatePasswordResetToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const reset = async (values: z.infer<typeof resetSchema>) => {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const validatedFields = resetSchema.safeParse(values);

  if (!validatedFields.success) {
    return {
      error: "Invalid email!",
    };
  }
  const { Email } = validatedFields.data;

  const res = await fetch(
    `https://pagepeddle.co.za/api/database/user/getUserByEmail?email=${values.Email.toLowerCase()}`
  );
  const data = await res.json();

  if (data.success != true) {
    console.error("Error:", data.error);
  }

  const existingUser = data.data;

  if (!existingUser) {
    return { error: "Email not found" };
  }

  const response = await fetch(
    `https://pagepeddle.co.za/api/database/tokens/generatePasswordResetToken?email=${Email.toLowerCase()}`
  );
  const info = await response.json();

  if (info.success != true) {
    console.error("Error:", info.error);
  }
  const passwordResetToken = info.data.token;

  await fetch(`https://pagepeddle.co.za/api/emails/sendPasswordResetEmail`, {
    method: "POST",
    body: JSON.stringify({
      email: values.Email.toLowerCase(),
      token: passwordResetToken,
    }),
  });

  return { success: "reset email sent" };
};
