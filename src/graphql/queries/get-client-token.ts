import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const getTokenQuery = gql`
  query token($id: ID!) {
    token(id: $id) {
      id
      name
      reference
      user {
        givenName
        familyName
        email
      }
      organization {
        name
      }
      bankAccount {
        accountNumber
        accountType
        bank
        bankName
        branchCode
      }
      balance
    }
  }
`;

export async function getClientToken(id: string) {
  const client = await getTradeSafeClient();
  const variables = { id };
  const data = await client.request(getTokenQuery, variables);
  return data;
}
