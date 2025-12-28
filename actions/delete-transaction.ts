"use server";

import { transactionDelete } from "@/src/graphql/mutations/delete-transaction";

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// DB init (kept for consistency with other actions)
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle({ client });

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

export const deleteTransaction = async (id: string) => {
  try {
    const deleteTransactionResult = (await transactionDelete({ id })) as {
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
