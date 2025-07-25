"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { signinSchema } from "@/validation/signin";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const signin = async (values: z.infer<typeof signinSchema>) => {
  const validatedFields = signinSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Email, Password, Name, Surname } = validatedFields.data;
  const hashedPassword = await bcrypt.hash(Password, 10);

  const existingUsers = await xata.db.nextauth_users
    .filter({
      email: Email.toLowerCase(),
    })
    .getFirst();

  if (existingUsers) {
    return { error: "Email already in use!" };
  } else {
    const createUser = await xata.db.nextauth_users.create({
      email: Email.toLowerCase(),
      password: hashedPassword,
      name: Name,
      surname: Surname,
      first_time: true,
    });

    const response = await fetch(
      `https://pagepeddle.co.za/api/database/tokens/generateVerificationToken?email=${Email.toLowerCase()}`
    );
    const info = await response.json();

    if (info.success != true) {
      console.error("Error:", info.error);
    }

    const verificationToken = info.data.token;

    await fetch(`https://pagepeddle.co.za/api/emails/sendVerificationEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        token: verificationToken,
        email: Email.toLowerCase(),
      }),
    });
    return { success: "Confirmation email sent" };
  }
};
