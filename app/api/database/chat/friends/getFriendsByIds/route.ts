import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const user1 = searchParams.get("user1");
    const user2 = searchParams.get("user2");

    if (!user1 && !user2) {
      return NextResponse.json(
        { success: false, error: "user1 and user2 is required" },
        { status: 400 }
      );
    }

    const friends = await xata.db.friends
      .filter({
        user1: user1,
        user2: user2,
      })
      .getFirst();

    return NextResponse.json({ success: true, data: friends });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
