export async function getTradeSafeAccessToken(): Promise<string> {
  const res = await fetch("https://auth.tradesafe.co.za/oauth/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: "9f1e94e4-fbbf-467a-afde-fcbb706742a3",
      client_secret: "l2V4g9lyg4ccZTPUt2hSCvjwe3hBJxuMU0U6PlGu",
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
