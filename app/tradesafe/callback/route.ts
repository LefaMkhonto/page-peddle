// app/api/tradesafe/callback/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    console.log("Headers:", Object.fromEntries(req.headers.entries()));

    const body = await req.json(); // Could throw if body is not valid JSON
    console.log("TradeSafe callback received:", body);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("❌ Error handling TradeSafe callback:", error.message);
    return NextResponse.json(
      { success: false, error: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
