"use server";

import * as z from "zod";
import { changeEmailsSchema } from "@/validation/emailChange";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const changeEmail = async (
  values: z.infer<typeof changeEmailsSchema>,
  currentUserEmail: string
) => {
  const validatedFields = changeEmailsSchema.safeParse(values);

  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "";

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Email } = validatedFields.data;

  const currentUser = await xata.db.nextauth_users
    .filter({ email: currentUserEmail.toLowerCase() })
    .getFirst();

  if (currentUser && currentUser.id) {
    const existingUser = await xata.db.nextauth_users
      .filter({
        email: Email.toLowerCase(),
      })
      .getFirst();

    if (existingUser) {
      return { error: "Email already in use!" };
    }

    await xata.db.nextauth_users.update(currentUser.id, {
      email: Email.toLowerCase(),
    });

    const verificationToken = await generateVerificationToken(Email);

    await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/sendVerificationEmail`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: verificationToken.token,
          email: Email.toLowerCase(),
        }),
      }
    );

    return { success: "Confirmation email sent" };
  } else {
    return { error: "User not found!" };
  }
};
