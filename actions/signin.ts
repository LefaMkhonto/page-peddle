"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { signinSchema } from "@/validation/signin";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const signin = async (values: z.infer<typeof signinSchema>) => {
  const validatedFields = signinSchema.safeParse(values);
  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "";

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Email, Password, Name, Surname } = validatedFields.data;
  const hashedPassword = await bcrypt.hash(Password, 10);

  const existingUsers = await xata.db.nextauth_users
    .filter({
      email: Email,
    })
    .getFirst();

  if (existingUsers) {
    return { error: "Email already in use!" };
  } else {
    const createUser = await xata.db.nextauth_users.create({
      email: Email,
      password: hashedPassword,
      name: Name,
      surname: Surname,
    });

    const verificationToken = await generateVerificationToken(Email);

    await fetch(`${baseUrl}/api/sendVerificationEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: verificationToken.token,
        email: Email,
      }),
    });

    return { success: "Confirmation email sent" };
  }
};
