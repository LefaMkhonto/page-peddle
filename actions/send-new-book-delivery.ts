"use server";

import * as z from "zod";
import { getXataClient } from "@/src/xata";
import { newBookOrders } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { getTransaction } from "@/src/graphql/queries/get-transaction";
import { allocationAcceptDelivery } from "@/src/graphql/mutations/allocation-accept-delivery";

// --------------------
// Database Client
// --------------------

// Supabase transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const sendNewBookDelivery = async (
  orderId: string,
  deliveryUrl: string,
) => {
  try {
    // Fetch order
    const order = await db
      .select()
      .from(newBookOrders)
      .where(eq(newBookOrders.id, orderId))
      .limit(1)
      .then((res) => res[0]);

    if (!order) {
      return { error: "error finding the order" };
    }

    // Handle TradeSafe transaction
    if (!order.tradesafeTransactionToken) {
      return { error: "Transaction token missing." };
    }

    let transactionResults;
    try {
      transactionResults = (await getTransaction({
        id: order.tradesafeTransactionToken,
      })) as {
        transaction: {
          id: string;
          allocations: Array<{ id: string }>;
        };
      };

      if (!transactionResults?.transaction?.allocations?.length) {
        throw new Error("No allocations found.");
      }

      await allocationAcceptDelivery({
        id: transactionResults.transaction.allocations[0].id,
      });
    } catch (error) {
      console.error("Error confirming TradeSafe transaction:", error);
      return { error: "Transaction failed." };
    }

    // Update order to mark delivery as sent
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
