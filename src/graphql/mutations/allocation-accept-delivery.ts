import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation allocationAcceptDelivery($id: ID!) {
    allocationAcceptDelivery(id: $id) {
      id
      state
    }
  }
`;

export async function allocationAcceptDelivery(input: {
  id: string | null | undefined;
}) {
  const client = await getTradeSafeClient();
  const variables = {
    id: input.id,
  };

  const data = await client.request(mutation, variables);
  return data;
}
