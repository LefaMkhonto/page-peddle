import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation checkoutLink($transactionId: ID!) {
    checkoutLink(transactionId: $transactionId)
  }
`;

export async function checkoutLink(input: {
  transactionId: string | null | undefined;
}) {
  const client = await getTradeSafeClient();
  const variables = {
    transactionId: input.transactionId,
  };

  const data = await client.request(mutation, variables);
  return data;
}
