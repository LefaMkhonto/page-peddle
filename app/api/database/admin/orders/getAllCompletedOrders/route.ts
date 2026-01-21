import { NextResponse } from "next/server";
import { newBookOrders, newBooks, users } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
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
    const orders = await db
      .select({
        userName: users.name,
        userSurname: users.surname,
        userEmail: users.email,
        id: newBookOrders.id,
        newBookIds: newBookOrders.newBookIds,
        deliveryLink: newBookOrders.deliveryLink,
        orderDate: newBookOrders.createdAt,
        street: newBookOrders.street,
        city: newBookOrders.city,
        town: newBookOrders.town,
        province: newBookOrders.province,
        postalCode: newBookOrders.postalCode,
      })
      .from(newBookOrders)
      .innerJoin(users, eq(users.id, newBookOrders.userId))
      .where(
        and(
          eq(newBookOrders.delivery, true),
          eq(newBookOrders.recieved, true),
          eq(newBookOrders.cancelled, false),
        ),
      );

    if (!orders) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 400 },
      );
    }

    if (!orders || orders.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    const updatedOrders = await Promise.all(
      orders.map(async (order) => {
        const bookIds = order.newBookIds;

        // Get unique book IDs with their counts
        const bookIdCounts = new Map<string, number>();
        bookIds?.forEach((bookId) => {
          bookIdCounts.set(bookId, (bookIdCounts.get(bookId) || 0) + 1);
        });

        // Fetch book details for unique IDs
        const booksOrdered = await Promise.all(
          Array.from(bookIdCounts.entries()).map(async ([bookId, quantity]) => {
            const book = await db
              .select()
              .from(newBooks)
              .where(eq(newBooks.id, bookId))
              .limit(1)
              .then((res) => res[0]);

            const color = book?.stock > 0 ? "text-blue-500" : "text-red-500";

            return {
              bookId: book?.id,
              name: book?.name,
              isbn: book?.isbn,
              quantity: quantity,
              color: color,
            };
          }),
        );

        return {
          ...order,
          booksOrdered: booksOrdered,
        };
      }),
    );

    return NextResponse.json({ success: true, data: updatedOrders });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
