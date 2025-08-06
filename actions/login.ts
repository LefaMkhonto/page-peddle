"use server";

import * as z from "zod";
import { loginSchema } from "@/validation/login";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
import bcrypt from "bcryptjs";
import { createToken } from "@/src/graphql/mutations/create-client-token";
import { getClientTokens } from "@/src/graphql/queries/get-client-tokens";
const xata = getXataClient();

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const validateLogin = async (values: z.infer<typeof loginSchema>) => {
  const validatedFields = loginSchema.safeParse(values);

  const user = await xata.db.nextauth_users
    .filter({ email: values.Email.toLowerCase() })
    .getFirst();

  if (validatedFields.success) {
    const { Email, Password } = validatedFields.data;
    if (user && !user?.emailVerified) {
      const verificationToken = await generateVerificationToken(Email);
      await fetch(`https://pagepeddle.co.za/api/sendVerificationEmail`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: verificationToken.token,
          email: Email.toLowerCase(),
        }),
      });
      return { success: "Confirmation email sent" };
    } else if (user && user.password) {
      const passwordsMatch = await bcrypt.compare(Password, user.password);

      if (passwordsMatch) {
        if (user?.first_time === true) {
          await fetch(`https://pagepeddle.co.za/api/emails/welcome`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              email: Email.toLowerCase(),
              firstName: user.name,
            }),
          });

          await xata.db.nextauth_users.update(user.id, {
            first_time: false,
          });
        }

        const createdToken = await createToken({
          givenName: user.name,
          familyName: user.surname,
          email: Email.toLowerCase(),
        });

        console.log("createdToken", createdToken);

        return {
          success: true,
          email: Email.toLowerCase(),
          password: user.password,
        };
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
