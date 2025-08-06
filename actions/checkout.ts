"use server";

import { getXataClient } from "@/src/xata";
import { createTransaction } from "@/src/graphql/mutations/create-transaction";
import { checkoutLink } from "@/src/graphql/mutations/create-checkout-link";

const xata = getXataClient();

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const checkout = async (
  total: number | null,
  userID: string | null,
  sellerID: string | null | undefined,
  bookID: string | undefined
) => {
  const books = await xata.db.Book.filter({
    user_id: userID,
    id: bookID,
  }).getMany();
  if (books.length != 0) {
    return { submittedBooks: true };
  }
  const book = bookID ? await xata.db.Book.read(bookID) : null;
  const bookPrice = book ? book.price : 0;
  const user = userID && (await xata.db.nextauth_users.read(userID));
  const seller = sellerID && (await xata.db.nextauth_users.read(sellerID));
  const agentFee = total && bookPrice ? total - bookPrice : 0;

  if (!user || !seller || agentFee < 0) {
    throw new Error("User or seller not found, or invalid agent fee.");
  }
  let transactionResult;
  try {
    transactionResult = (await createTransaction({
      title: book?.name || "No title available",
      description: book?.description || "No description available",
      value: total, // Assuming price is stored in the book object
      buyerToken: user.tradesafe_token,
      sellerToken: seller.tradesafe_token,
      agentToken: "309ldc1xB6wEME03eNKxT",
      agentFee: agentFee, // Assuming agent fee is calculated as total - book price
    })) as { transactionCreate: { id: string } };
    console.log("Transaction created:", transactionResult);
  } catch (error) {
    console.error("Error creating transaction:", error);
    return { error: true };
  }

  let checkoutLinkResult;
  try {
    checkoutLinkResult = (await checkoutLink({
      transactionId: transactionResult.transactionCreate.id,
    })) as { checkoutLink: { checkoutLink: string } };
    console.log("Checkout link created:", checkoutLinkResult);
  } catch (error) {
    console.error("Error creating checkout link:", error);
    return { error: true };
  }

  return {
    success: true,
    checkoutLink: checkoutLinkResult.checkoutLink.checkoutLink,
  };
};
