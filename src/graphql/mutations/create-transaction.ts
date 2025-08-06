import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const mutation = gql`
  mutation transactionCreate(
    $title: String!
    $description: String!
    $value: Float
    $buyerToken: String
    $sellerToken: String
    $agentToken: String
    $agentFee: Float
  ) {
    transactionCreate(
      input: {
        title: $title
        description: $description
        industry: GENERAL_GOODS_SERVICES
        currency: ZAR
        feeAllocation: AGENT
        allocations: {
          create: [
            {
              title: $title
              description: $description
              value: $value
              daysToDeliver: 100
              daysToInspect: 100
            }
          ]
        }
        parties: {
          create: [
            { token: $buyerToken, role: BUYER }
            { token: $sellerToken, role: SELLER }
            {
              token: $agentToken
              role: AGENT
              fee: $agentFee
              feeType: FLAT
              feeAllocation: SELLER
            }
          ]
        }
      }
    ) {
      id
      createdAt
    }
  }
`;

export async function createTransaction(input: {
  title: string;
  description: string;
  value: number | undefined | null;
  buyerToken: string | null | undefined;
  sellerToken: string | null | undefined;
  agentToken: string;
  agentFee: number;
}) {
  const client = await getTradeSafeClient();
  const variables = {
    title: input.title,
    description: input.description,
    value: input.value,
    buyerToken: input.buyerToken,
    sellerToken: input.sellerToken,
    agentToken: input.agentToken,
    agentFee: input.agentFee,
  };

  const data = await client.request(mutation, variables);
  return data;
}
