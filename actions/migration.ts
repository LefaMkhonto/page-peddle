"use server";

import { fetchBooksAndStore } from "@/data/textbook_list";

import migratePicturesAndIds from "@/data/migration";

export async function runMigrate() {
  await migratePicturesAndIds();
  return { success: true };
}
