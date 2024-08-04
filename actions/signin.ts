"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { signinSchema } from "@/validation/signin";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
import { sendVerificationEmail } from "@/lib/mail";
const xata = getXataClient();

export const signin = async (values: z.infer<typeof signinSchema>) => {
  const validatedFields = signinSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Email, Password, Username } = validatedFields.data;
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
      name: Username,
    });

    const verificationToken = await generateVerificationToken(Email);

    await sendVerificationEmail(Email, verificationToken.token);

    /// send vairfication token  email
    // await fetch("/api/welcome", {
    //   method: "POST",
    //   body: JSON.stringify({
    //     email: Email,
    //     firstName: Username, // dynamic name
    //   }),
    // });
    return { success: "Confirmation email sent" };
  }
};
