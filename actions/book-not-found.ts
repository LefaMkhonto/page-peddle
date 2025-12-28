"use server";

import * as z from "zod";
import { bookNotFoundSchema } from "@/validation/bookNotFound";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { bookNotFound } from "@/src/drizzle/db/schema";

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, {
  prepare: false,
});

const db = drizzle({ client });
export const bookNotFoundHere = async (
  values: z.infer<typeof bookNotFoundSchema>,
  userEmail: string
) => {
  const validatedFields = bookNotFoundSchema.safeParse(values);

  if (!validatedFields.success) {
    return { error: "Invalid fields!" };
  }

  const { Isbn, Title } = validatedFields.data;

  try {
    await db
      .insert(bookNotFound)
      .values({
        isbn: Number(Isbn),
        title: Title,
        userEmail: userEmail,
      })
      .execute();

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
