import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "userId is required" },
        { status: 400 }
      );
    }

    const data = await xata.db.orders // gets the books the user bought or ordered
      .filter({
        user_id: userId,
      })
      .getMany();

    const books = await Promise.all(
      data.map(async (order) => {
        const book = order.book_id
          ? await xata.db.Book.read(order.book_id.id)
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
