import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";
import { after } from "node:test";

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

    const apiKey = process.env.NEXT_PUBLIC_XATA_API_KEY;
    const endpoint = `https://LefaMkhonto-s-workspace-vsb3lq.us-east-1.xata.sh/db/page_peddle:main/tables/Book/query`;

    // Build the body
    var body: any = {
      filter: {
        isbn: parseFloat(isbn),
        school_id: schoolId,
        sold: false,
        delivered: false,
      },
      page: {
        size: 1,
      },
    };

    // Add pagination cursor
    if (pageCursor && direction === "next") {
      body = {
        page: {
          size: 1,
          after: pageCursor,
        },
      };
    } else if (pageCursor && direction === "previous") {
      body = {
        page: {
          size: 1,
          before: pageCursor,
        },
      };
    }

    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.message || "Xata API error");
    }

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Error:", error.message);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
