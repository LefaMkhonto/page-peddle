"use server";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import { books } from "@/src/drizzle/db/schema";

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

export const changePrice = async (Price: string, postId: string) => {
  try {
    await db
      .update(books)
      .set({ price: parseFloat(Price).toString() })
      .where(eq(books.id, "48286b63-d664-4da6-87c0-0e98b8863ce1"))
      .execute();

    return { success: true };
  } catch (error) {
    return { error: true };
  }
};
