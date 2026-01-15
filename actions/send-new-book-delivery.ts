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

export const sendNewBookDelivery = async (
  orderId: string,
  deliveryUrl: string
) => {
  try {
    await db
      .update(newBookOrders)
      .set({ delivery: true, deliveryLink: deliveryUrl })
      .where(eq(newBookOrders.id, orderId));

    return { success: true };
  } catch (err) {
    console.error("Error approving students:", err);
    return {
      success: false,
      error: "Apllication error: could not confirm delivery",
    };
  }
};
