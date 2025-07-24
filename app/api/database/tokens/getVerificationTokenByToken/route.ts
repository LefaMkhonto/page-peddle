import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";
import { getUserByEmail } from "@/data/user";
import { getVerificationTokenByEmail } from "@/data/verification-token";

export async function GET(request: Request) {
  const xata = getXataClient();
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token");

    if (!token) {
      return NextResponse.json(
        { success: false, error: "token is required" },
        { status: 400 }
      );
    }

    const verificationToken = await xata.db.nextauth_verificationTokens
      .filter({
        token: token,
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
