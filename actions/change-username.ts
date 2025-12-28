"use server";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq } from "drizzle-orm";
import { users } from "@/src/drizzle/db/schema";

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

export const changeUserName = async (
  Name: string,
  Surname: string,
  id: string
) => {
  try {
    await db
      .update(users)
      .set({ name: Name, surname: Surname })
      .where(eq(users.id, id))
      .execute();

    return { success: true };
  } catch (error) {
    return { error: true };
  }
};
