import { getXataClient } from "@/src/xata";
import { NextRequest, NextResponse } from "next/server";

const xata = getXataClient();

export async function GET(req: NextRequest) {
  try {
    let date = new Date();

    const records = await xata.db.orders
      .filter({
        cancelDate: { $lt: date },
      })
      .getAll();

    if (records && records.length > 0) {
      for (let index = 0; index < records.length; index++) {
        const userId = records[index].user_id?.id;
        const bookId = records[index].book_id?.id;

        if (!userId || !bookId) {
          continue; // Skip if user_id or book_id is null or undefined
        }

        const buyer = await xata.db.nextauth_users.read(userId);
        const Book = await xata.db.Book.read(bookId);

        if (!Book) {
          continue; // Skip if BookId is null or undefined
        }

        const sellerId = Book.user_id?.id;
        if (!sellerId) {
          continue; // Skip if sellerId is null or undefined
        }

        const seller = await xata.db.nextauth_users.read(sellerId);

        const imageSrc = Book.picture && Book.picture[0]?.url;
        const school = Book.school_id
          ? await xata.db.Schools.read(Book.school_id)
          : null;

        const update = await xata.db.Book.update(bookId, {
          sold: false,
        });

        const deleteOrder = await xata.db.orders.delete(records[index].id);

        // Construct the full URL for the fetch request
        const baseUrl = `${req.nextUrl.protocol}//${req.nextUrl.host}`;
        const apiUrlBuyer = `${baseUrl}/api/autoCancelBuyerEmail`;
        const apiUrlSeller = `${baseUrl}/api/autoCancelSellerEmail`;

        try {
          const response = await fetch(apiUrlBuyer, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: buyer?.name,
              imagesrc: imageSrc,
              title: Book?.name,
              Isbn: Book?.isbn,
              school: school?.label,
              email: buyer?.email,
            }),
          });

          if (!response.ok) {
            console.error(
              `Failed to send email for order ${records[index].id}:`,
              await response.text()
            );
          }
        } catch (fetchError) {
          console.error(
            `Fetch error for order ${records[index].id}:`,
            fetchError
          );
        }

        try {
          const response = await fetch(apiUrlSeller, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              name: seller?.name,
              imagesrc: imageSrc,
              title: Book?.name,
              Isbn: Book?.isbn,
              school: school?.label,
              email: seller?.email,
            }),
          });

          if (!response.ok) {
            console.error(
              `Failed to send email for order ${records[index].id}:`,
              await response.text()
            );
          }
        } catch (fetchError) {
          console.error(
            `Fetch error for order ${records[index].id}:`,
            fetchError
          );
        }
      }
    }

    return NextResponse.json({ status: 200 });
  } catch (error) {
    console.error("GET error:", error);
    return NextResponse.json({ error }, { status: 500 });
  }
}

export async function handler(req: NextRequest) {
  if (req.method === "GET") {
    return GET(req);
  } else {
    return NextResponse.json(
      { message: "Method Not Allowed" },
      { status: 405 }
    );
  }
}
