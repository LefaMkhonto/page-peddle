"use server";

import { fetchBooksAndStore } from "@/data/textbook_list";

export async function runBookFetch(isbns: string[]) {
  await fetchBooksAndStore(isbns);
  return { success: true };
}
