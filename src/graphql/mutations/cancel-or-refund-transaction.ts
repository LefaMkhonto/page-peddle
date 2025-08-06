import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation transactionCancel($id: String, $comment: String) {
    transactionCancel(id: $id, comment: $comment) {
      state
    }
  }
`;

export async function cancelTransaction(input: {
  id: string | null | undefined;
  comment?: string | null;
}) {
  const client = await getTradeSafeClient();
  const variables = {
    id: input.id,
    comment: input.comment || null,
  };

  const data = await client.request(mutation, variables);
  return data;
}
