const googleApiKey = process.env.NEXT_PUBLIC_GOOGLE_BOOKS_API;

export async function getStatus(ISBN: string) {
  const res = await fetch(
    "https://www.googleapis.com/books/v1/volumes?q=isbn:" +
      ISBN +
      "&key=" +
      googleApiKey
  );

  return res;
}

export async function getBook(ISBN: string) {
  const res = await fetch(
    "https://www.googleapis.com/books/v1/volumes?q=isbn:" +
      ISBN +
      "&key=" +
      googleApiKey
  );
  // Parse the response as JSON
  const data = await res.json();

  // Return the parsed data
  return data;
}
