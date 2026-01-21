"use server";

import gen from "@codedipper/random-code";
import { getTransaction } from "@/src/graphql/queries/get-transaction";
import { allocationStartDelivery } from "@/src/graphql/mutations/allocation-start-delivery";
import { createNewBookOrder } from "@/actions/create-new-book-order";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, and } from "drizzle-orm";

import {
  orders,
  users,
  books,
  schools,
  wishlist,
  friends,
  conversations,
  messages,
  conversationMembers,
  newBookOrders,
  newBookCart,
  newBooks,
} from "@/src/drizzle/db/schema";

const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

export const createOrder = async (transactionID: string | null | undefined) => {
  // check for existing order (by tradesafe token)
  const existingOrderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.tradesafeTransactionToken, transactionID ?? ""))
    .limit(1);
  const existingOrder = existingOrderRows[0];
  if (existingOrder) {
    return { error: "Order already exists for this transaction." };
  }
  // check for existing order (by tradesafe token)
  const existingNewBookOrderRows = await db
    .select()
    .from(newBookOrders)
    .where(eq(newBookOrders.tradesafeTransactionToken, transactionID ?? ""))
    .limit(1);
  const existingNewBookOrder = existingNewBookOrderRows[0];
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
    console.error("Error getting transaction:", error);
    return { error: "Error getting the transaction details" };
  }

  if (TransactionResults?.transaction?.title === "Order of new books") {
    const newBookOrderResult = await createNewBookOrder(transactionID);
    return newBookOrderResult;
  }

  const parties = TransactionResults?.transaction?.parties ?? [];
  const buyer = parties.find((p: any) => p.role === "BUYER");
  const seller = parties.find((p: any) => p.role === "SELLER");

  const buyerTransactionId = buyer?.details?.tokenId;
  const sellerTransactionId = seller?.details?.tokenId;

  // find users by tradesafe token
  const buyerRows = await db
    .select()
    .from(users)
    .where(eq(users.tradesafeToken, buyerTransactionId ?? ""))
    .limit(1);
  const userRow = buyerRows[0];

  const sellerRows = await db
    .select()
    .from(users)
    .where(eq(users.tradesafeToken, sellerTransactionId ?? ""))
    .limit(1);
  const sellerUserRow = sellerRows[0];

  const userId = userRow?.id ?? null;
  const sellerId = sellerUserRow?.id ?? null;

  // get the book belonging to the seller with matching title/description
  const bookRows = await db
    .select()
    .from(books)
    .where(
      and(
        eq(books.userId, sellerId ?? ""),
        eq(books.name, TransactionResults?.transaction?.title ?? ""),
        eq(
          books.description,
          TransactionResults?.transaction?.description ?? "",
        ),
      ),
    )
    .limit(1);
  const book = bookRows[0];

  if (!book) {
    throw new Error(
      "Book not found for the given seller and transaction details.",
    );
  }

  // generate order number & cancel date
  const date = new Date();
  date.setDate(date.getDate() + 7);
  const OrderNumber = gen();

  // ensure buyer did not order their own book
  const buyerBookRows = await db
    .select()
    .from(books)
    .where(and(eq(books.userId, userId ?? ""), eq(books.id, book.id)));
  if (buyerBookRows.length !== 0) {
    return { submittedBooks: true };
  }

  const bookPrice = (book as any).price ?? 0;
  const imageSrc = (book as any).pictureUrls;

  // read full user and seller rows by id
  const userFullRow =
    userId !== null
      ? (await db.select().from(users).where(eq(users.id, userId)).limit(1))[0]
      : null;
  const sellerFullRow =
    sellerId !== null
      ? (
          await db.select().from(users).where(eq(users.id, sellerId)).limit(1)
        )[0]
      : null;

  const total = TransactionResults?.transaction?.allocations?.[0]?.value ?? 0;
  const agentFee = total && bookPrice ? total - bookPrice : 0;

  if (!userFullRow || !sellerFullRow || agentFee < 0) {
    throw new Error("User or seller not found, or invalid agent fee.");
  }

  // get school if exists
  const schoolId = (book as any).schoolId ?? null;
  const schoolData =
    schoolId !== null
      ? (
          await db
            .select()
            .from(schools)
            .where(eq(schools.id, schoolId))
            .limit(1)
        )[0]
      : null;

  // create the order
  const createdOrder = await db
    .insert(orders)
    .values({
      userId: userId,
      bookId: book.id,
      orderNumber: OrderNumber,
      cancelDate: date,
      tradesafeTransactionToken: transactionID ?? "",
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

  // send emails (unchanged)
  await fetch(`https://pagepeddle.co.za/api/emails/orderBook`, {
    method: "POST",
    body: JSON.stringify({
      buyerName: userFullRow.name,
      orderNumber: OrderNumber,
      imagesrc: imageSrc,
      email: userFullRow.email,
      Isbn: (book as any).isbn,
      school: schoolData?.label,
      sellerName: sellerFullRow.name,
      sellerEmail: sellerFullRow.email,
      title: book.name,
      bookID: book.id,
    }),
  });

  await fetch(`https://pagepeddle.co.za/api/emails/orderedBook`, {
    method: "POST",
    body: JSON.stringify({
      buyerName: userFullRow.name,
      buyerEmail: userFullRow.email,
      imagesrc: imageSrc,
      email: sellerFullRow.email,
      Isbn: (book as any).isbn,
      school: schoolData?.label,
      merchantName: sellerFullRow.name,
      title: book.name,
      bookID: book.id,
    }),
  });

  // mark book sold
  await db
    .update(books)
    .set({ sold: true })
    .where(eq(books.id, book.id))
    .execute();

  // remove wishlist items for this book
  const wishlistItems = await db
    .select()
    .from(wishlist)
    .where(eq(wishlist.bookId, book.id));
  const wishlistIDs = wishlistItems.map((w: any) => w.id);
  if (wishlistIDs.length > 0) {
    await Promise.all(
      wishlistIDs.map((id: string) =>
        db.delete(wishlist).where(eq(wishlist.id, id)).execute(),
      ),
    );
  }

  // create conversation / friend relations / initial message
  const friend1Rows = await db
    .select()
    .from(friends)
    .where(
      and(
        eq(friends.user1Id, userId ?? ""),
        eq(friends.user2Id, sellerId ?? ""),
      ),
    )
    .limit(1);
  const friend1 = friend1Rows[0];

  const friend2Rows = await db
    .select()
    .from(friends)
    .where(
      and(
        eq(friends.user1Id, sellerId ?? ""),
        eq(friends.user2Id, userId ?? ""),
      ),
    )
    .limit(1);
  const friend2 = friend2Rows[0];

  let conversationId: string | null = null;
  if (friend1 && (friend1 as any).conversationId) {
    conversationId = (friend1 as any).conversationId;
  } else if (friend2 && (friend2 as any).conversationId) {
    conversationId = (friend2 as any).conversationId;
  } else {
    conversationId = null;
  }

  const existingConversation =
    conversationId !== null
      ? (
          await db
            .select()
            .from(conversations)
            .where(eq(conversations.id, conversationId))
            .limit(1)
        )[0]
      : null;

  const initialMessage = "Hey I have just ordered your book";

  if (!existingConversation) {
    const createdConversation = await db
      .insert(conversations)
      .values({})
      .returning()
      .execute();

    const convId = (createdConversation?.[0] ?? createdConversation[0])?.id;

    await db
      .insert(friends)
      .values({
        user1Id: userId,
        user2Id: sellerId,
        conversationId: convId,
      })
      .execute();

    await db
      .insert(conversationMembers)
      .values({ memberId: userId, conversationId: convId })
      .execute();
    await db
      .insert(conversationMembers)
      .values({ memberId: sellerId, conversationId: convId })
      .execute();

    const createdMessage = await db
      .insert(messages)
      .values({
        type: "text",
        content: initialMessage,
        imageUrl: null,
        senderId: userId,
        conversationId: convId,
      })
      .returning()
      .execute();

    const messageId = (createdMessage?.[0] ?? createdMessage[0])?.id;

    await db
      .update(conversations)
      .set({ lastMessageId: messageId, bookId: book.id })
      .where(eq(conversations.id, convId))
      .execute();

    await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: sellerFullRow.email,
        firstName: sellerFullRow.name,
        senderFirstName: userFullRow.name,
        message: initialMessage,
        type: "text",
      }),
    });
  } else {
    const createdMessage = await db
      .insert(messages)
      .values({
        type: "text",
        content: initialMessage,
        imageUrl: null,
        senderId: userId,
        conversationId: existingConversation.id,
      })
      .returning()
      .execute();

    const messageId = (createdMessage?.[0] ?? createdMessage[0])?.id;

    await db
      .update(conversations)
      .set({ lastMessageId: messageId, bookId: book.id })
      .where(eq(conversations.id, existingConversation.id))
      .execute();

    await fetch(`https://pagepeddle.co.za/api/emails/chatEmail`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: sellerFullRow.email,
        firstName: sellerFullRow.name,
        senderFirstName: userFullRow.name,
        message: initialMessage,
        type: "text",
      }),
    });
  }

  return { success: true };
};
