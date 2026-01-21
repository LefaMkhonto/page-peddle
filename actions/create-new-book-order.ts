"use server";

import gen from "@codedipper/random-code";
import { getTransaction } from "@/src/graphql/queries/get-transaction";
import { allocationStartDelivery } from "@/src/graphql/mutations/allocation-start-delivery";
import { calculateNewBookDeliveryFee } from "@/lib/delivery-fee";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, and, inArray } from "drizzle-orm";

import {
  orders,
  users,
  books,
  schools,
  newBookOrders,
  newBookCart,
  wishlist,
  friends,
  conversations,
  messages,
  conversationMembers,
  newBooks,
} from "@/src/drizzle/db/schema";

const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

export const createNewBookOrder = async (
  transactionID: string | null | undefined,
) => {
  // check for existing order (by tradesafe token)
  const existingOrderRows = await db
    .select()
    .from(newBookOrders)
    .where(eq(newBookOrders.tradesafeTransactionToken, transactionID ?? ""))
    .limit(1);
  const existingOrder = existingOrderRows[0];
  if (existingOrder) {
    return { error: "Order already exists for this transaction." };
  }

  let TransactionResults;
  try {
    if (!transactionID) {
      throw new Error("transactionID is required and must be a string.");
    }
    TransactionResults = (await getTransaction({ id: transactionID })) as {
      transaction: {
        id: string;
        parties: Array<any>;
        title: string;
        description: string;
        allocations: Array<any>;
      };
    };
  } catch (error) {
    console.error("Error getting transaction on new book order:", error);
    return { error: "Error getting the transaction details" };
  }

  const parties = TransactionResults?.transaction?.parties ?? [];
  const buyer = parties.find((p: any) => p.role === "BUYER");
  const buyerTransactionId = buyer?.details?.tokenId;

  const buyerRows = await db
    .select()
    .from(users)
    .where(eq(users.tradesafeToken, buyerTransactionId ?? ""))
    .limit(1);
  const userRow = buyerRows[0];
  const userId = userRow?.id ?? null;

  const cartBooks = await db
    .select()
    .from(newBookCart)
    .where(eq(newBookCart.userId, userId ?? ""));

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

  // Calculate subtotal based on quantity of each book in cart
  const groupedByBookId = cartBooks.reduce((acc: Record<string, any>, item) => {
    const bookId = item.newBookId;
    if (bookId && !acc[bookId]) {
      acc[bookId] = { quantity: 0 };
    }
    if (bookId) {
      acc[bookId].quantity += 1;
    }
    return acc;
  }, {});

  const subtotal = dbBooks.reduce((sum: number, book) => {
    const quantity = groupedByBookId[book.id]?.quantity ?? 1;
    return sum + Number(book.price) * quantity;
  }, 0);

  // Calculate delivery fee based on total number of books
  const numberOfBooks = cartBooks.length;
  const {
    deliveryFee: baseDeliveryFee,
    estimatedTotalWeightKg,
    deliveryPricingModel,
  } = calculateNewBookDeliveryFee(numberOfBooks);

  // Calculate payment processing fee (2.5% of preliminary total)
  const transactionFee = 11.5;
  const preliminaryTotal = subtotal + baseDeliveryFee + transactionFee;
  const paymentProcessingFee = Number((preliminaryTotal * 0.025).toFixed(2));
  const deliveryFee = Number(
    (baseDeliveryFee + paymentProcessingFee).toFixed(2),
  );

  const total = Number((subtotal + deliveryFee + transactionFee).toFixed(2));

  // Extract location from first cart item (all items should have the same location)
  const location = cartBooks[0];
  const street = location?.street ?? null;
  const city = location?.city ?? null;
  const town = location?.town ?? null;
  const province = location?.province ?? null;
  const postalCode = location?.postalCode ?? null;

  // create the order
  const createdOrder = await db
    .insert(newBookOrders)
    .values({
      userId: userId ?? undefined,
      newBookIds: bookIds,
      tradesafeTransactionToken: transactionID ?? "",
      street,
      city,
      town,
      province,
      postalCode,
      deliveryFee: deliveryFee.toString(),
      estimatedTotalWeightKg: estimatedTotalWeightKg.toString(),
      deliveryPricingModel,
    })
    .returning()
    .execute();

  // start delivery for the allocation
  try {
    await allocationStartDelivery({
      id: TransactionResults?.transaction?.allocations?.[0]?.id,
    });
  } catch (error) {
    console.error("Error starting delivery:", error);
    return { error: "Error starting the delivery of the transaction" };
  }

  await fetch(`https://pagepeddle.co.za/api/emails/newBookOrder`, {
    method: "POST",
    body: JSON.stringify({
      buyerName: userRow?.name,
      orderNumber: createdOrder[0]?.id,
      books: dbBooks.map((book) => ({
        isbn: book.isbn,
        title: book.name,
        imageUrl: book.pictureUrls,
        price: book.price,
        quantity: groupedByBookId[book.id]?.quantity ?? 1,
      })),
      subtotal: subtotal,
      deliveryFee: deliveryFee,
      transactionFee: transactionFee,
      total: total,
      orderId: createdOrder[0]?.id,
      email: userRow?.email,
    }),
  });

  const deleteCartItems = await db
    .delete(newBookCart)
    .where(eq(newBookCart.userId, userId ?? ""))
    .execute();

  return { success: true };
};
