"use server";

import * as z from "zod";
import { uploadBookSchema } from "@/validation/uploadBooks";
import { getStatus, getBook } from "@/data/book";
import { getXataClient } from "@/src/xata";
import { useState } from "react";
import { XataFile } from "@xata.io/client";

const xata = getXataClient();

export const sellBookSubmit = async (
  submitValues: z.infer<typeof uploadBookSchema>,
  userId: string,
  uploadedImage: boolean,
  croppedImage: string | null,
  conditions: { value: string; label: string }[]
) => {
  let uploadBook = null;
  let foundBook = null;
  let databaseBook = null;

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  const Isbn = submitValues.Isbn;
  const School = submitValues.School;
  const Price = submitValues.Price;
  const Condition = submitValues.Condition;

  try {
    const user = await xata.db.nextauth_users.read(userId);
    const databaseSearch = await xata.db.book_search
      .filter({
        isbn: parseFloat(Isbn),
      })
      .getFirst();

    if (databaseSearch) {
      uploadBook = databaseSearch;
      databaseBook = true;
      foundBook = databaseSearch;
    } else {
      try {
        const status = await getStatus(Isbn);
        const book = await getBook(Isbn);
        if (!book || !book.items || book.items.length === 0) {
          throw new Error("Book not found on Google API");
        }
        uploadBook = book;
        foundBook = book;
      } catch (error) {
        console.error(
          "Book not found on google. Please check the ISBN and try again.",
          error
        );
      }
    }
    const uploadedBook = databaseSearch
      ? await xata.db.Book.filter({
          user_id: userId,
          name: foundBook?.title,
        }).getFirst()
      : await xata.db.Book.filter({
          user_id: userId,
          name: foundBook.items[0].volumeInfo.title,
        }).getFirst();

    if (uploadedBook && user?.second_hand_seller === false) {
      return { error: "You cannot upload a book you've already uploaded." };
    } else {
      if (!databaseSearch && uploadedImage === true) {
        // const base64 = await convertBase64(file);
        const base64 = croppedImage?.split(",")[1];

        const school = await xata.db.Schools.filter({
          value: School,
        }).getFirst();

        // Get the label for the selected condition value
        const conditionLabel =
          conditions.find((condition) => condition.value === Condition)
            ?.label || Condition; // Default to the value if not found

        const record = await xata.db.Book.create({
          name: foundBook.items[0].volumeInfo.title,
          isbn: parseFloat(Isbn),
          school_id: school?.id,
          price: parseFloat(Price),
          sold: false,
          user_id: userId,
          picture: [XataFile.fromBase64(base64 as string)],
          description: foundBook.items[0].searchInfo.textSnippet,
          authors: foundBook.items[0].volumeInfo.authors,
          condition: conditionLabel,
        });
        return { success: "Book uploaded successfully!" };
      } else if (
        databaseBook === true &&
        databaseSearch &&
        uploadedImage === true
      ) {
        // const base64 = await convertBase64(file);
        const base64 = croppedImage?.split(",")[1];

        const school = await xata.db.Schools.filter({
          value: School,
        }).getFirst();

        // Get the label for the selected condition value
        const conditionLabel =
          conditions.find((condition) => condition.value === Condition)
            ?.label || Condition; // Default to the value if not found

        const record = await xata.db.Book.create({
          name: foundBook.title,
          isbn: parseFloat(Isbn),
          school_id: school?.id,
          price: parseFloat(Price),
          sold: false,
          user_id: userId,
          picture: [XataFile.fromBase64(base64 as string)],
          description: foundBook.description,
          authors: foundBook.authors,
          condition: conditionLabel,
        });
        return { success: "Book uploaded successfully!" };
      } else if (!uploadBook && !databaseSearch) {
        return { error: "error ISBN" };
      } else if (uploadedImage != true) {
        return { error: "error image" };
      }
    }
  } catch (error) {
    const status = await getStatus(Isbn);
    console.error(
      "Book not found on the google api dude. Please check the ISBN and try again.",
      error
    );
    if (status.status != 200) {
      return { error: "error ISBN" };
    } else {
      return { error: "error ISBN" };
      // Need to add an icon that allows to see reason why betwen it not existing and or available on DB
    }
  }
};
