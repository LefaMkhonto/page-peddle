import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userID = searchParams.get("userID");

    if (!userID) {
      return NextResponse.json(
        { success: false, error: "userID is required" },
        { status: 400 }
      );
    }

    const wishlist = await xata.db.wishlist // gets the books the user wishlisted
      .filter({
        wishlister: userID,
      })
      .getMany();

    const books = await Promise.all(
      wishlist.map(async (wishlist) => {
        const book = wishlist.book
          ? await xata.db.Book.read(wishlist.book.id)
          : null;
        return {
          ...book,
        };
      })
    );
    const validBooks = books.filter((book) => book !== null);

    return NextResponse.json({ success: true, data: validBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
