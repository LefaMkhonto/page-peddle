import { gql } from "graphql-request";
import { getTradeSafeClient } from "@/src/lib/tradesafe-client";

const query = gql`
  query Tokens {
    tokens {
      data {
        id
        name
        reference
        user {
          givenName
          familyName
          email
          mobile
        }
        organization {
          name
          tradeName
          type
          registration
          taxNumber
        }
      }
    }
  }
`;

export async function getClientTokens() {
  const client = await getTradeSafeClient();
  console.log("TradeSafe Client initialized for getClientTokens", client);
  const data = await client.request(query);
  return data;
}
