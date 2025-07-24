import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

export async function GET(request: Request) {
  const xata = getXataClient();
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email");

    if (!email) {
      return NextResponse.json(
        { success: false, error: "Email is required" },
        { status: 400 }
      );
    }

    const verificationToken = await xata.db.nextauth_verificationTokens
      .filter({
        identifier: email,
      })
      .getFirst();

    return NextResponse.json({
      success: true,
      data: verificationToken,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
