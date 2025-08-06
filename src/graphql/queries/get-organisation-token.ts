import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const query = gql`
  query {
    apiProfile {
      organizations {
        name
        token
      }
    }
  }
`;

export async function getOrganisationTokens() {
  const client = await getTradeSafeClient();
  console.log("TradeSafe Client initialized for getClientTokens", client);
  const data = await client.request(query);
  return data;
}
