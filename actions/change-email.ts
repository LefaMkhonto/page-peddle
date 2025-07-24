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

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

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

    const response = await fetch(
      `${baseUrl}/api/database/tokens/generateVerificationToken?email=${Email.toLowerCase()}`
    );
    const info = await response.json();

    if (info.success != true) {
      console.error("Error:", info.error);
    }

    const verificationToken = info.data.token;

    // const verificationToken = await generateVerificationToken(values.Email);

    await fetch(
      `${process.env.NEXT_PUBLIC_BASE_URL}/api/emails/sendVerificationEmail`,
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
