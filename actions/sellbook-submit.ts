"use server";

import * as z from "zod";
import { uploadBookSchema } from "@/validation/uploadBooks";
import { getStatus, getBook } from "@/data/book";
import { books, schools, users, bookSearch } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { createClient } from "@supabase/supabase-js";

// --------------------
// Database Clients
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

// Supabase Storage client
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY!
);

// --------------------
// Helper Functions
// --------------------
function decodeBase64Image(base64: string) {
  const match = base64.match(/^data:(image\/[a-zA-Z+]+);base64,(.+)$/);

  if (!match) {
    throw new Error("Invalid base64 image format");
  }

  const mimeType = match[1];
  const data = match[2];

  const buffer = Buffer.from(data, "base64");
  const extension = mimeType.split("/")[1];

  return { buffer, mimeType, extension };
}

// --------------------
// Server Action
// --------------------
export const sellBookSubmit = async (
  submitValues: z.infer<typeof uploadBookSchema>,
  userId: string,
  uploadedImage: boolean,
  croppedImage: string | null,
  conditions: { value: string; label: string }[]
) => {
  const { Isbn, School, Price, Condition } = submitValues;

  try {
    // --------------------
    // User
    // --------------------
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      return { error: "User not found" };
    }

    // --------------------
    // Book Search Cache
    // --------------------
    const [databaseSearch] = await db
      .select()
      .from(bookSearch)
      .where(eq(bookSearch.isbn, Number(Isbn)))
      .limit(1);

    // --------------------
    // Normalized Book Shape
    // --------------------
    let normalizedBook: {
      title: string;
      authors: string[];
      description: string | null;
    };

    if (databaseSearch) {
      normalizedBook = {
        title: databaseSearch.title ?? "",
        authors: databaseSearch.authors
          ? databaseSearch.authors.split(",").map((a) => a.trim())
          : [],
        description: databaseSearch.description ?? null,
      };
    } else {
      const status = await getStatus(Isbn);
      if (status.status !== 200) {
        return { error: "Invalid ISBN" };
      }

      const book = await getBook(Isbn);
      if (!book?.items?.length) {
        return { error: "Invalid ISBN" };
      }

      const volume = book.items[0].volumeInfo;

      normalizedBook = {
        title: volume.title ?? "",
        authors: volume.authors ?? [],
        description: volume.description ?? null,
      };
    }

    // --------------------
    // Duplicate Check
    // --------------------
    const [existingBook] = await db
      .select()
      .from(books)
      .where(
        and(eq(books.userId, userId), eq(books.name, normalizedBook.title))
      )
      .limit(1);

    if (existingBook && user.secondHandSeller === false) {
      return { error: "You cannot upload a book you've already uploaded." };
    }

    if (!uploadedImage || !croppedImage) {
      return { error: "Image is required" };
    }

    console.log("croppedImage:", croppedImage.concat().slice(0, 30) + "...");

    // --------------------
    // School
    // --------------------
    const [school] = await db
      .select()
      .from(schools)
      .where(eq(schools.value, School))
      .limit(1);

    const conditionLabel =
      conditions.find((c) => c.value === Condition)?.label ?? Condition;

    // --------------------
    // Image Upload
    // --------------------
    let image;

    try {
      image = decodeBase64Image(croppedImage);
    } catch (e) {
      console.error(e);
      return { error: "Invalid image data" };
    }

    const filePath = `public/pictures/${userId}/${crypto.randomUUID()}.${image.extension}`;

    const { error: uploadError } = await supabase.storage
      .from("pictures")
      .upload(filePath, image.buffer, {
        contentType: image.mimeType,
        upsert: false,
      });

    if (uploadError) {
      console.error("Supabase upload error:", uploadError);
      return { error: "Image upload failed" };
    }

    const {
      data: { publicUrl },
    } = supabase.storage.from("pictures").getPublicUrl(filePath);

    // --------------------
    // Insert Book
    // --------------------
    await db.insert(books).values({
      name: normalizedBook.title,
      isbn: Number(Isbn),
      schoolId: school?.id ?? null,
      price: Price,
      sold: false,
      userId: userId,
      pictureUrls: publicUrl,
      description: normalizedBook.description,
      authors: normalizedBook.authors,
      condition: conditionLabel,
    });

    return { success: "Book uploaded successfully!" };
  } catch (error) {
    console.error(error);
    return { error: "Unexpected server error" };
  }
};
