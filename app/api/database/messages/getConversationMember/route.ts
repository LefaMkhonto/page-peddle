import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const conversationId = searchParams.get("conversationId");
    const memberId = searchParams.get("memberId");

    if (!conversationId && !memberId) {
      return NextResponse.json(
        { success: false, error: "conversationId is required" },
        { status: 400 }
      );
    }

    const membership = await xata.db.conversationMembers
      .filter({
        memberId: memberId,
        conversationId: conversationId,
      })
      .getFirst();

    return NextResponse.json({ success: true, data: membership });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
