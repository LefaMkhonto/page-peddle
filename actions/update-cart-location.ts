"use server";

import { newBookCart } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

interface UpdateCartLocationResult {
  success: boolean;
  message?: string;
  error?: string;
}

export async function updateCartLocation(
  userId: string,
  street: string,
  city: string,
  postalCode: string,
  town: string,
  province: string
): Promise<UpdateCartLocationResult> {
  try {
    if (!userId) {
      return {
        success: false,
        error: "User ID is required",
      };
    }

    if (!street || !city || !postalCode || !town || !province) {
      return {
        success: false,
        error: "All location fields are required",
      };
    }

    // Update all cart items for this user with location data
    await db
      .update(newBookCart)
      .set({
        street,
        city,
        postalCode,
        town,
        province,
      })
      .where(eq(newBookCart.userId, userId))
      .execute();

    return {
      success: true,
      message: "Cart location updated successfully",
    };
  } catch (error: any) {
    console.error("Error updating cart location:", error);
    return {
      success: false,
      error: error.message || "An error occurred while updating the location",
    };
  }
}
