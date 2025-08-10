import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation AllocationStartDelivery($id: ID!) {
    allocationStartDelivery(id: $id) {
      id
      state
    }
  }
`;

export async function allocationStartDelivery(input: {
  id: string | null | undefined;
}) {
  const client = await getTradeSafeClient();
  const variables = {
    id: input.id,
  };

  const data = await client.request(mutation, variables);
  return data;
}
