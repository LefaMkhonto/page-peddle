import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation transactionDelete($id: String) {
    transactionDelete(id: $id) {
      id
    }
  }
`;

export async function transactionDelete(input: { id: string }) {
  const client = await getTradeSafeClient();
  const variables = {
    id: input.id,
  };

  const data = await client.request(mutation, variables);
  return data;
}
