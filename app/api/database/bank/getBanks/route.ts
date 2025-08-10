import { NextResponse } from "next/server";
import { getXataClient } from "@/src/xata";

const xata = getXataClient();

export async function GET(request: Request) {
  try {
    const banksData = await xata.db.banks.select(["value", "label"]).getAll();

    return NextResponse.json({ success: true, data: banksData });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
