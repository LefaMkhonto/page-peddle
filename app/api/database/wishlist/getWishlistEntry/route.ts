import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const bookId = searchParams.get("bookId");
    const wishlister = searchParams.get("wishlister");

    if (!bookId && !wishlister) {
      return NextResponse.json(
        { success: false, error: "bookId and wishlister is required" },
        { status: 400 }
      );
    }

    const wishlistEntry = await xata.db.wishlist
      .filter({
        book: bookId,
        wishlister: wishlister,
      })
      .getFirst();

    return NextResponse.json({ success: true, data: wishlistEntry });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
