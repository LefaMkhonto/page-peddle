import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const popularBooks = await xata.db.Book.sort(
      "xata.createdAt",
      "desc"
    ).getPaginated({
      pagination: { size: 8 },
    });

    return NextResponse.json({ success: true, data: popularBooks });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
