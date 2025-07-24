import { NextResponse } from "next/server";
import { getUserByEmail } from "@/data/user";
import { generateVerificationToken } from "@/lib/tokens";
import { getVerificationTokenByEmail } from "@/data/verification-token";
import { v4 as uuidv4 } from "uuid";
import { getXataClient } from "@/src/xata";

export async function GET(request: Request) {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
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

    const token = uuidv4();
    const expires = new Date(new Date().getTime() + 3600 * 1000);

    const response = await fetch(
      `${baseUrl}/api/database/tokens/getVerificationTokenByEmail?email=${email.toLowerCase()}`
    );
    const info = await response.json();

    if (info.success != true) {
      console.error("Error:", info.error);
    }

    const existingToken = info.data;

    if (existingToken) {
      await xata.db.nextauth_verificationTokens.delete(existingToken.id);
    }

    const verificationToken = await xata.db.nextauth_verificationTokens.create({
      identifier: email,
      token: token,
      expires: expires,
    });

    return NextResponse.json({ success: true, data: verificationToken });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
