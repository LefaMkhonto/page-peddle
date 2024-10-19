"use server";

import * as z from "zod";
import { loginSchema } from "@/validation/login";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
import bcrypt from "bcryptjs";
import { sendVerificationEmail } from "@/lib/mail";
const xata = getXataClient();

export const validateLogin = async (values: z.infer<typeof loginSchema>) => {
  const validatedFields = loginSchema.safeParse(values);

  const user = await xata.db.nextauth_users
    .filter({ email: values.Email })
    .getFirst();

  if (validatedFields.success) {
    const { Email, Password } = validatedFields.data;
    if (user && !user?.emailVerified) {
      const verificationToken = await generateVerificationToken(Email);
      await sendVerificationEmail(Email, verificationToken.token);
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
