import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const School = searchParams.get("School");

    if (!School) {
      return NextResponse.json(
        { success: false, error: "School is required" },
        { status: 400 }
      );
    }

    const school = await xata.db.Schools.filter({ value: School }).getFirst();

    return NextResponse.json({ success: true, data: school });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
