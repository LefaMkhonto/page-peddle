"use server";

import * as z from "zod";
import { getXataClient } from "@/src/xata";
import { newBookOrders } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Supabase transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const confirmNewBookAvailable = async (values: any) => {
  try {
    // // Ensure values.student_ids exists and is an array
    if (!Array.isArray(values)) {
      throw new Error("Invalid student_ids provided");
    }

    // update all the newBookOrders with the given ids to set available to true

    await Promise.all(
      values.map(async (orderId: string) => {
        await db
          .update(newBookOrders)
          .set({ recieved: true })
          .where(eq(newBookOrders.id, orderId));
      })
    );

    return { success: true };
  } catch (err) {
    console.error("Error approving students:", err);
    return { success: false, error: err };
  }
};
