import "dotenv/config";

import { drizzle } from "drizzle-orm/postgres-js";
import { eq, and, gte, lte } from "drizzle-orm";
import postgres from "postgres";

import { getXataClient } from "@/src/xata";
import { books, users, schools } from "@/src/drizzle/db/schema";
import { createClient } from "@supabase/supabase-js";

// --------------------
// Database Clients
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, {
  prepare: false,
});

const db = drizzle({ client });

const xata = getXataClient();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!
);

// --------------------
// Migration Script
// --------------------

export default async function migratePicturesAndIds() {
  try {
    // 1. Fetch all books from Xata
    const xataBooks = await xata.db.Book.select([
      "id",
      "picture.base64Content",
      "school_id.label",
      "user_id.email",
      "xata.createdAt",
    ]).getAll();

    console.log(`📚 Fetched ${xataBooks.length} books from Xata`);

    // 2. Process each book
    for (const book of xataBooks) {
      console.log(`\n🔄 Processing Xata book: ${book.id}`);

      // --------------------
      // Find matching Supabase book (±5 seconds leeway)
      // --------------------

      const xataDate = new Date(book.xata.createdAt);
      const start = new Date(xataDate.getTime() - 5000);
      const end = new Date(xataDate.getTime() + 5000);

      const supabaseBook = await db
        .select()
        .from(books)
        .where(
          and(
            gte(books.createdAt, start.toISOString()),
            lte(books.createdAt, end.toISOString())
          )
        )
        .limit(1);

      if (!supabaseBook.length) {
        console.warn(`❌ No Supabase book found for Xata book ${book.id}`);
        return;
      }

      // --------------------
      // Upload picture to Supabase storage
      // --------------------

      let pictureUrl: string | null = null;

      if (book?.picture?.[0]?.base64Content) {
        const fileName = `public/${book.id}_${Date.now()}.jpg`;
        const buffer = Buffer.from(book.picture[0].base64Content, "base64");

        const { error: uploadError } = await supabase.storage
          .from("pictures")
          .upload(fileName, buffer, {
            contentType: "image/jpeg",
            upsert: false,
          });

        if (uploadError) {
          console.error(
            `⚠️ Failed to upload image for book ${book.id}`,
            uploadError
          );
        } else {
          const { data } = supabase.storage
            .from("pictures")
            .getPublicUrl(fileName);

          pictureUrl = data.publicUrl;
        }
      }

      // --------------------
      // Find user
      // --------------------

      const user = await db
        .select()
        .from(users)
        .where(eq(users.email, book.user_id?.email ?? ""))
        .limit(1);

      if (!user.length) {
        console.warn(
          `⚠️ User not found for book ${book.id}: ${book.user_id?.email}`
        );
        return;
      }

      // --------------------
      // Find school
      // --------------------

      const school = await db
        .select()
        .from(schools)
        .where(eq(schools.label, book.school_id?.label ?? ""))
        .limit(1);

      if (!school.length) {
        console.warn(
          `⚠️ School not found for book ${book.id}: ${book.school_id?.label}`
        );
        return;
      }

      // --------------------
      // Update Supabase book
      // --------------------

      await db
        .update(books)
        .set({
          pictureUrls: pictureUrl,
          userId: user[0].id,
          schoolId: school[0].id,
        })
        .where(eq(books.id, supabaseBook[0].id));

      console.log(`✅ Migrated book ${book.id}`);
    }
    console.log("\n🎉 Migration complete!");
  } catch (error) {
    console.error("🔥 Migration error:", error);
  } finally {
    await client.end();
  }
}
