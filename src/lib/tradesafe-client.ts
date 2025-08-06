import { GraphQLClient } from "graphql-request";
import { getTradeSafeAccessToken } from "./tradesafe-token"; // you handle auth here

export async function getTradeSafeClient() {
  const token = await getTradeSafeAccessToken();

  return new GraphQLClient("https://api-developer.tradesafe.dev/graphql", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}
