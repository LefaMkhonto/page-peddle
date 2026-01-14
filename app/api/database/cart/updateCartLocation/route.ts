import { NextResponse } from "next/server";
import { newBookCart } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export async function POST(request: Request) {
  try {
    const { userId, street, city, postalCode, town, province } =
      await request.json();

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID is required" },
        { status: 400 }
      );
    }

    if (!street || !city || !postalCode || !town || !province) {
      return NextResponse.json(
        { success: false, error: "All location fields are required" },
        { status: 400 }
      );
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

    return NextResponse.json({
      success: true,
      message: "Cart location updated successfully",
    });
  } catch (error: any) {
    console.error("Error updating cart location:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
