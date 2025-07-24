import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const isbn = searchParams.get("isbn");
    const schoolId = searchParams.get("schoolId");
    const pageCursor = searchParams.get("pageCursor");
    const direction = searchParams.get("direction");

    if (!isbn || !schoolId) {
      return NextResponse.json(
        {
          success: false,
          error: "isbn and schoolId is required",
        },
        { status: 400 }
      );
    }
    const parsedIsbn = parseFloat(isbn);
    var Page = await xata.db.Book.filter({
      isbn: parsedIsbn,
      school_id: schoolId,
      sold: false,
      delivered: false,
    }).getPaginated({ pagination: { size: 1 } });

    // console.log("Page", Page);

    if (pageCursor) {
      if (direction === "next") {
        Page = await Page.nextPage();
      }
      if (direction === "previous") {
        Page = await Page.previousPage();
      }
    }
    return NextResponse.json({ success: true, data: Page });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
