"use server";

import { getXataClient } from "@/src/xata";
import { tokenAccountWithdraw } from "@/src/graphql/mutations/token-account-withdraw";

const xata = getXataClient();

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
export const withdrawFunds = async (id: string, balance: number | null) => {
  let TokenAccountWithdrawResults;
  try {
    TokenAccountWithdrawResults = await tokenAccountWithdraw({
      id: id,
      value: parseFloat(String(balance)),
    });
  } catch (error) {
    console.error("Error withdrawing funds:", error);
    return { error: true };
  }

  return {
    success: true,
  };
};
