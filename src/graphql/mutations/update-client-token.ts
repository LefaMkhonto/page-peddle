import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

//need to include user information to change
const mutation = gql`
  mutation tokenUpdate(
    $id: ID!
    $accountNumber: String
    $accountType: BankAccountType
    $bank: UniversalBranchCode
    $givenName: String
    $familyName: String
  ) {
    tokenUpdate(
      id: $id
      input: {
        bankAccount: {
          accountNumber: $accountNumber
          accountType: $accountType
          bank: $bank
        }
        user: { givenName: $givenName, familyName: $familyName }
        settings: { payout: { interval: IMMEDIATE, refund: IMMEDIATE } }
      }
    ) {
      bankAccount {
        accountNumber
        accountType
        bank
        bankName
        branchCode
      }
      settings {
        payout {
          interval
          refund
        }
      }
      id
      user {
        givenName
        familyName
        email
      }
    }
  }
`;

export async function updateToken(input: {
  id: string;
  accountNumber?: string;
  accountType?: string;
  bank?: string;
  givenName?: string;
  familyName?: string;
}) {
  const client = await getTradeSafeClient();
  const variables: Record<string, any> = {
    id: input.id,
  };
  if (input.accountNumber !== undefined)
    variables.accountNumber = input.accountNumber;
  if (input.accountType !== undefined)
    variables.accountType = input.accountType;
  if (input.bank !== undefined) variables.bank = input.bank;
  if (input.givenName !== undefined) variables.givenName = input.givenName;
  if (input.familyName !== undefined) variables.familyName = input.familyName;

  const data = await client.request(mutation, variables);
  return data;
}
