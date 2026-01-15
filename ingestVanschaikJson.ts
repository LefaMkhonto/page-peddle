import fs from "fs/promises";
import path from "path";
import { newBooks } from "./src/drizzle/db/schema.js";
import { imageSize } from "image-size";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

const googleApiKey = "AIzaSyDjOsayQ5Sl5PbAW8EObNtsp4hUyoKJAgc";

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

// --------------------
// Database Client
// --------------------

// Supabase transaction pooling

const client = postgres(
  "postgresql://postgres.yawzyxemueicufgcvxan:Batman.*123Lee@aws-1-eu-central-1.pooler.supabase.com:6543/postgres"!,
  { prepare: false }
);
const db = drizzle(client);

// --------------------
// Normalized Book Shape
// --------------------
let normalizedBook: {
  authors: string[];
  description: string | null;
  publisher: string | null;
};

/**
 * Fallback image used when Vanschaik returns their logo
 */
const FALLBACK_IMAGE_URL =
  "https://yawzyxemueicufgcvxan.supabase.co/storage/v1/object/public/pictures/public/android-chrome-512x512.png";

/**
 * Extracts the LAST ISBN from a Vanschaik handle.
 * Handles:
 * - multiple ISBNs (uses the last)
 * - "ep" suffixes (removes them)
 */
function extractIsbnFromHandle(handle: string): string | null {
  const match = handle.match(/\d{10,13}(?=[^0-9]|$)/);
  return match ? match[0] : null;
}

/**
 * Builds the Vanschaik image URL using the ISBN
 */
function buildVanschaikImageUrl(isbn: string): string {
  return `http://images.vanschaik.com/book/${isbn}/w300h800.jpg`;
}

/**
 * Determines whether the image is a REAL book cover
 * Vanschaik logo images are always 300×420
 */
async function isValidBookCover(imageUrl: string): Promise<boolean> {
  try {
    const res = await fetch(imageUrl);
    if (!res.ok) return false;

    const buffer = Buffer.from(await res.arrayBuffer());
    const dimensions = imageSize(buffer);

    if (!dimensions.width || !dimensions.height) return false;

    // Vanschaik logo = 300x420
    if (dimensions.width === 300 && dimensions.height === 420) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

/**
 * Main ingestion function
 */
async function ingestJsonFile(filePath: string) {
  const raw = await fs.readFile(filePath, "utf-8");
  const parsed = JSON.parse(raw);

  if (!Array.isArray(parsed.items)) {
    throw new Error("Invalid JSON format: expected an 'items' array");
  }

  const books = parsed.items;

  for (const book of books) {
    try {
      /**
       * 1. Extract ISBN from handle
       */
      const isbn = extractIsbnFromHandle(book.handle);

      if (!isbn) {
        console.warn(`Skipping book with no ISBN: ${book.title}`);
        continue;
      }

      /**
       * 2. Image handling
       *    - Use Vanschaik image if valid
       *    - Otherwise use fallback image
       */
      const vanschaikImageUrl = buildVanschaikImageUrl(isbn);
      const hasCover = await isValidBookCover(vanschaikImageUrl);

      const finalImageUrl = hasCover ? vanschaikImageUrl : FALLBACK_IMAGE_URL;

      /**
       * 3. Google Books enrichment
       *    Only fetch if Vanschaik data is missing
       */
      let description = book.description ?? null;
      let publisher = book.publisher ?? null;
      let authors: string[] = [];

      if (!description || !publisher) {
        const googleBook = await getBook(isbn);

        const volumeInfo = googleBook?.items?.[0]?.volumeInfo ?? null;

        if (volumeInfo) {
          description ??= volumeInfo.description ?? null;
          publisher ??= volumeInfo.publisher ?? null;
          authors = volumeInfo.authors ?? [];
        }
      }

      /**
       * 4. Author fallback
       *    Vanschaik only provides a single vendor
       */
      if (!authors.length) {
        authors = [book.vendor];
      }

      /**
       * 5. Insert into database
       */
      await db.insert(newBooks).values({
        name: book.title, // title → name
        isbn: Number(isbn),
        price: book.price,
        description,
        publisher,
        authors,
        pictureUrls: finalImageUrl,
      });

      console.log(`Inserted: ${book.title}`);
    } catch (error) {
      console.error(`Failed to insert book: ${book.title}`, error);
    }
  }
}

/**
 * ENTRY POINT
 * Allows passing JSON file path as CLI argument
 */
const jsonFilePath = process.argv[2];

if (!jsonFilePath) {
  throw new Error("Please provide a path to a JSON file");
}

(async () => {
  try {
    await ingestJsonFile(path.resolve(jsonFilePath));
  } catch (error) {
    console.error("Fatal ingestion error:", error);
    process.exit(1);
  }
})();
