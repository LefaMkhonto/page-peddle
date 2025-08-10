import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation tokenAccountWithdraw($id: ID!, $value: Float!) {
    tokenAccountWithdraw(id: $id, value: $value)
  }
`;

export async function tokenAccountWithdraw(input: {
  id: string | null | undefined;
  value: number | null | undefined;
}) {
  const client = await getTradeSafeClient();
  const variables = {
    id: input.id,
    value: input.value,
  };

  const data = await client.request(mutation, variables);
  return data;
}
