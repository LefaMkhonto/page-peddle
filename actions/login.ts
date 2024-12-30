"use server";

import * as z from "zod";
import { loginSchema } from "@/validation/login";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
import bcrypt from "bcryptjs";
const xata = getXataClient();

export const validateLogin = async (values: z.infer<typeof loginSchema>) => {
  const validatedFields = loginSchema.safeParse(values);
  const baseUrl = process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "";

  console.log("the base Url", process.env.NEXT_PUBLIC_BASE_URL);

  const user = await xata.db.nextauth_users
    .filter({ email: values.Email })
    .getFirst();

  if (validatedFields.success) {
    const { Email, Password } = validatedFields.data;
    if (user && !user?.emailVerified) {
      const verificationToken = await generateVerificationToken(Email);
      console.log("the base Url", process.env.NEXT_PUBLIC_BASE_URL);
      await fetch(`${baseUrl}/api/sendVerificationEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: verificationToken.token,
          email: Email,
        }),
      });
      return { success: "Confirmation email sent" };
    } else if (user && user.password) {
      const passwordsMatch = await bcrypt.compare(Password, user.password);

      if (passwordsMatch) {
        return { success: true, email: Email, password: user.password };
      } else {
        return { error: "Invalid credentials" };
      }
    } else {
      return { error: "Account does not exist" };
    }
  } else {
    return { error: "Validation failed" };
  }
};
