const clientId = process.env.TRADESAFE_CLIENT_ID;
const clientSecret = process.env.TRADESAFE_SECRET;

export async function getTradeSafeAccessToken(): Promise<string> {
  const res = await fetch("https://auth.tradesafe.co.za/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId ?? "",
      client_secret: clientSecret ?? "",
    }),
    cache: "no-store",
  });

  // Fix so that it get via environment variables

  if (!res.ok) {
    const text = await res.text(); // log the error body (likely HTML)
    throw new Error(`Failed to fetch token: ${res.status} - ${text}`);
  }

  const data = await res.json();
  return data.access_token; // not just `data`, only return the token
}
