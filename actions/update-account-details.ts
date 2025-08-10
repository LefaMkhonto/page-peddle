"use server";

import * as z from "zod";
import { getXataClient } from "@/src/xata";
import { updateBankDetailsSchema } from "@/validation/updateBankDetails";
import { updateToken } from "@/src/graphql/mutations/update-client-token";

const xata = getXataClient();

export const updateBankDetails = async (
  values: z.infer<typeof updateBankDetailsSchema>,
  client_token: string,
  name: string,
  surname: string
) => {
  const AccountType = values.AccountType;
  const Bank = values.Bank;
  const AccountNumber = values.AccountNumber;

  try {
    let updateTokenResult;
    try {
      updateTokenResult = await updateToken({
        id: client_token,
        accountNumber: AccountNumber,
        bank: Bank,
        accountType: AccountType,
        givenName: name,
        familyName: surname,
      });
    } catch (error) {
      console.error("Error updating transaction:", error);
      return { error: true };
    }
    return { success: true };
  } catch (error) {
    console.error("Error updating account details:", error);
    return { error: true };
  }
};
