const googleApiKey = process.env.NEXT_PUBLIC_GOOGLE_BOOKS_API;
import { getXataClient } from "@/src/xata";
import { XataFile } from "@xata.io/client";

const xata = getXataClient();
const GOOGLE_BOOKS_API = "https://www.googleapis.com/books/v1/volumes?q=isbn:";

/**
 * Fetches book data for a list of ISBNs from Google Books API
 * and stores them in Xata tables accordingly.
 *
 * Tables used:
 * - textbook_list (isbn, title, image)
 * - image_not_found (isbn, title)
 * - book_not_found (isbn)
 */
export async function fetchBooksAndStore(isbns: string[]) {
  for (const isbn of isbns) {
    try {
      // 🧩 1. Check if the book already exists in textbook_list
      // normalize: remove spaces and dashes
      const cleanedIsbn = String(isbn).replace(/[\s-]/g, "");

      // must be all digits
      if (!/^\d+$/.test(cleanedIsbn)) {
        console.warn(
          `⚠️ Invalid ISBN (non-digit characters) provided: ${isbn}`
        );
        const numericIsbn = cleanedIsbn.replace(/\D/g, "");
        if (!numericIsbn) {
          console.warn(
            `⚠️ Could not extract digits from ISBN: ${isbn} — skipping DB insert.`
          );
        } else {
          await xata.db.book_not_found
            .create({ isbn: Number(numericIsbn) })
            .catch(() => {});
        }
        continue;
      }

      // must be 9, 10 or 13 digits
      if (![9, 10, 13].includes(cleanedIsbn.length)) {
        console.warn(
          `⚠️ Invalid ISBN length (${cleanedIsbn.length}) for: ${isbn}`
        );
        await xata.db.book_not_found
          .create({ isbn: Number(cleanedIsbn) })
          .catch(() => {});
        continue;
      }

      // convert to Number when purely numeric (safe for 9/10/13 digits)
      const normalizedIsbn: string | number = /^\d+$/.test(cleanedIsbn)
        ? Number(cleanedIsbn)
        : cleanedIsbn;

      // replace the source array entry so later iterations see the normalized form
      const idx = isbns.indexOf(isbn);
      if (idx !== -1) {
        isbns[idx] = String(normalizedIsbn);
      }

      // provide a normalized value for the rest of this iteration
      // use `currentIsbn` in any newly-added code; existing code expects `isbn` so you may
      // replace occurrences of `isbn` with `currentIsbn` if you refactor further.
      const currentIsbn = Number(normalizedIsbn);
      const existing = await xata.db.textbook_list
        .filter({ isbn: currentIsbn })
        .getFirst();
      // skip if previously flagged as missing image
      const imageMissing = await xata.db.image_not_found
        .filter({ isbn: currentIsbn })
        .getFirst();
      if (imageMissing) {
        console.log(
          `⏭️ Skipping ISBN ${currentIsbn} (already flagged in image_not_found)`
        );
        continue;
      }

      // skip if previously flagged as not found
      const bookMissing = await xata.db.book_not_found
        .filter({ isbn: currentIsbn })
        .getFirst();
      if (bookMissing) {
        console.log(
          `⏭️ Skipping ISBN ${currentIsbn} (already flagged in book_not_found)`
        );
        continue;
      }
      if (existing) {
        console.log(`⏭️ Skipping ISBN ${currentIsbn} (already exists)`);
        continue;
      }

      // 🌐 2. Fetch data from Google Books API
      const response = await fetch(
        `${GOOGLE_BOOKS_API}${isbn}${"&key="}${googleApiKey}`
      );
      if (!response.ok) {
        console.warn(`❌ Google API request failed for ISBN: ${isbn}`);
        await xata.db.book_not_found.create({ isbn: currentIsbn });
        continue;
      }

      const data = await response.json();
      if (!data.items || data.items.length === 0) {
        console.warn(`⚠️ No Google Books result for ISBN: ${isbn}`);
        await xata.db.book_not_found.create({ isbn: currentIsbn });
        continue;
      }

      const book = data.items[0].volumeInfo;
      const title = book.title || "Unknown Title";
      const imageUrl = book.imageLinks?.thumbnail;

      // 🖼️ 3. Handle missing image case
      if (!imageUrl) {
        console.log(`⚠️ No image found for ISBN: ${isbn}`);
        await xata.db.image_not_found.create({
          isbn: currentIsbn,
          title: title,
        });
        await xata.db.textbook_list.create({
          isbn: currentIsbn,
          title: title,
        });
        continue;
      }

      // 📥 4. Download and convert image to Base64
      let base64Image: string | null = null;
      try {
        const imgResponse = await fetch(imageUrl);
        if (imgResponse.ok) {
          const buffer = await imgResponse.arrayBuffer();
          base64Image = Buffer.from(buffer).toString("base64");
        } else {
          console.warn(`⚠️ Image fetch failed for ISBN: ${isbn}`);
        }
      } catch (error) {
        console.error(`⚠️ Error fetching image for ISBN ${isbn}:`, error);
      }

      // 🧾 5. Store book data in textbook_list
      await xata.db.textbook_list.create({
        isbn: currentIsbn,
        title: title,
        image: XataFile.fromBase64(base64Image as string),
      });

      console.log(`✅ Added book: ${title} (ISBN: ${isbn})`);
    } catch (error) {
      console.error(`🚨 Error processing ISBN ${isbn}:`, error);
    }
  }

  console.log("🎉 Finished processing all ISBNs.");
}
