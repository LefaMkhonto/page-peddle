"use server";

import { getXataClient } from "@/src/xata";
import { createTransaction } from "@/src/graphql/mutations/create-transaction";
import { checkoutLink } from "@/src/graphql/mutations/create-checkout-link";
import { transactionDelete } from "@/src/graphql/mutations/delete-transaction";

const xata = getXataClient();

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const deleteTransaction = async (id: string) => {
  let deleteTransactionResult;
  try {
    deleteTransactionResult = (await transactionDelete({ id })) as {
      transactionDelete: { id: string };
    };
    console.log("Transaction deleted:", deleteTransactionResult);
  } catch (error) {
    console.error("Error deleting transaction:", error);
    return { error: true };
  }

  return {
    success: true,
  };
};
