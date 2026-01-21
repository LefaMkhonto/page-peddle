"use server";

import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { eq, and, inArray } from "drizzle-orm";
import { books, users, newBooks, newBookCart } from "@/src/drizzle/db/schema";
import { createTransaction } from "@/src/graphql/mutations/create-transaction";
import { checkoutLink } from "@/src/graphql/mutations/create-checkout-link";
import { calculateNewBookDeliveryFee } from "@/lib/delivery-fee";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

interface DeliveryLocation {
  street: string;
  city: string;
  town?: string;
  province: string;
  postalCode: string;
}

export const newBookCheckout = async (
  total: number | null,
  userId: string | null,
  cartIds: string[] | null,
  location: DeliveryLocation | null,
) => {
  const client = postgres(process.env.DATABASE_URL!, { prepare: false });
  const db = drizzle({ client });

  try {
    if (total === null || total <= 0) {
      throw new Error("Total amount is required and must be positive.");
    }

    if (!userId) {
      throw new Error("User ID is required.");
    }

    if (!cartIds || cartIds.length === 0) {
      throw new Error("Cart IDs are required.");
    }

    if (!location) {
      throw new Error("Delivery location is required.");
    }

    // Calculate delivery fee based on number of books
    const numberOfBooks = cartIds.length;
    const {
      deliveryFee: baseDeliveryFee,
      estimatedTotalWeightKg,
      deliveryPricingModel,
    } = calculateNewBookDeliveryFee(numberOfBooks);

    // Calculate payment processing fee (2.5% of preliminary total)
    const transactionFee = 11.5;
    const preliminaryTotal = total + baseDeliveryFee + transactionFee;
    const paymentProcessingFee = Number((preliminaryTotal * 0.025).toFixed(2));
    const deliveryFee = Number(
      (baseDeliveryFee + paymentProcessingFee).toFixed(2),
    );
    const checkoutTotal = Number(
      (total + deliveryFee + transactionFee).toFixed(2),
    );

    // Update cart items with location data
    await Promise.all(
      cartIds.map((cartId) =>
        db
          .update(newBookCart)
          .set({
            street: location.street,
            city: location.city,
            town: location.town,
            province: location.province,
            postalCode: location.postalCode,
          })
          .where(eq(newBookCart.id, cartId))
          .execute(),
      ),
    );

    // Retrieve books from cart
    const cartBooks = await db
      .select()
      .from(newBookCart)
      .where(inArray(newBookCart.id, cartIds));

    if (cartBooks.length === 0) {
      throw new Error("No books found in cart.");
    }

    const bookIds = cartBooks
      .map((item) => item.newBookId)
      .filter(Boolean) as string[];

    const dbBooks = await db
      .select()
      .from(newBooks)
      .where(inArray(newBooks.id, bookIds));

    const bookTitles = dbBooks.map((book) => book.name).join(", ");
    const submittedCartIds = cartBooks.map((item) => item.id).join(",");

    // Get user
    const userRows = await db.select().from(users).where(eq(users.id, userId));
    const user = userRows[0];

    if (!user) {
      throw new Error("User not found.");
    }

    let transactionResult;
    try {
      transactionResult = (await createTransaction({
        title: "Order of new books",
        description: bookTitles || "No title available",
        value: checkoutTotal,
        buyerToken: (user as any).tradesafeToken,
        sellerToken: process.env.TRADESAFE_AGENT_TOKEN!,
        agentToken: process.env.TRADESAFE_AGENT_TOKEN!,
        agentFee: deliveryFee, // Agent fee is used for delivery costs
      })) as { transactionCreate: { id: string } };
    } catch (error) {
      console.error("Error creating transaction:", error);
      throw error;
    }

    let checkoutLinkResult;
    try {
      checkoutLinkResult = (await checkoutLink({
        transactionId: transactionResult.transactionCreate.id,
      })) as { checkoutLink: string };
    } catch (error) {
      console.error("Error creating checkout link:", error);
      throw error;
    }

    return {
      success: true,
      checkoutLink: checkoutLinkResult.checkoutLink,
    };
  } finally {
    try {
      await client.end();
    } catch (_) {
      // ignore
    }
  }
};
