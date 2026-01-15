import { NextResponse } from "next/server";
import { newBookOrders, newBooks } from "@/src/drizzle/db/schema";
import { eq, inArray } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get("orderId");

    if (!orderId) {
      return NextResponse.json(
        { success: false, error: "orderId is required" },
        { status: 400 }
      );
    }

    const order = await db
      .select({
        id: newBookOrders.id,
        recieved: newBookOrders.recieved,
        delivery: newBookOrders.delivery,
        newBookIds: newBookOrders.newBookIds,
        street: newBookOrders.street,
        city: newBookOrders.city,
        town: newBookOrders.town,
        province: newBookOrders.province,
        postalCode: newBookOrders.postalCode,
        deliveryLink: newBookOrders.deliveryLink,
        deliveryFee: newBookOrders.deliveryFee,
        estimatedTotalWeightKg: newBookOrders.estimatedTotalWeightKg,
        deliveryPricingModel: newBookOrders.deliveryPricingModel,
      })
      .from(newBookOrders)
      .where(eq(newBookOrders.id, orderId))
      .limit(1)
      .then((res) => res[0]);

    if (!order) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 }
      );
    }

    const newBookIds = order.newBookIds;

    if (!newBookIds || newBookIds.length === 0) {
      return NextResponse.json(
        { success: false, error: "No books found in this order" },
        { status: 404 }
      );
    }

    const books = await db
      .select({
        id: newBooks.id,
        isbn: newBooks.isbn,
        name: newBooks.name,
        price: newBooks.price,
        pictureUrls: newBooks.pictureUrls,
      })
      .from(newBooks)
      .where(inArray(newBooks.id, newBookIds));

    const ordersWithBooks = { ...order, books };

    return NextResponse.json({ success: true, data: ordersWithBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
