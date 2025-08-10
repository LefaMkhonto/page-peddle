import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const getTransactionQuery = gql`
  query transaction($id: ID!) {
    transaction(id: $id) {
      id
      title
      description
      auxiliaryData
      parties {
        id
        role
        details {
          user {
            givenName
            familyName
            email
          }
          tokenId
        }
      }
      allocations {
        id
        value
      }
    }
  }
`;

export async function getTransaction(input: { id: string }) {
  const client = await getTradeSafeClient();
  const variables = { id: input.id };
  const data = await client.request(getTransactionQuery, variables);
  return data;
}
