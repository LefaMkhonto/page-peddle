// app/api/tradesafe/callback/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json(); // Or .text() if it's not JSON

    // Log or handle the callback payload
    console.log("TradeSafe callback received:", body);

    // TODO: Validate and process the payload (e.g., update DB, confirm payment, etc.)

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error handling TradeSafe callback:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
