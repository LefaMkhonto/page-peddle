"use server";

import * as z from "zod";
import bcrypt from "bcryptjs";
import { signinSchema } from "@/validation/signin";
import { generateVerificationToken } from "@/lib/tokens";
import { getXataClient } from "@/src/xata";
import { createToken } from "@/src/graphql/mutations/create-client-token";
import { bookNotFoundSchema } from "@/validation/bookNotFound";
const xata = getXataClient();

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const bookNotFound = async (
  values: z.infer<typeof bookNotFoundSchema>,
  userEmail: string
) => {
  const validatedFields = bookNotFoundSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Isbn, Title } = validatedFields.data;

  try {
    const uploadBook = await xata.db.book_not_found.create({
      isbn: Number(Isbn),
      title: Title,
      userEmail: userEmail,
    });
    await fetch("https://pagepeddle.co.za/api/emails/bookNotFound", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isbn: Isbn,
        title: Title,
        userEmail: userEmail,
        email: "notifications@pagepeddle.co.za",
      }),
    });
    return { success: true };
  } catch (error) {
    return { error: true };
  }
};
