import { Resend } from "resend";
import ChatEmail from "@/src/emails/chatEmail";
import { NextResponse } from "next/server";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { firstName, email, senderFirstName, message, type } =
      await request.json();

    if (!resend) {
      return Response.json(
        { success: false, error: "Resend API key is not configured" },
        { status: 500 }
      );
    }

    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Incoming message",
      react: ChatEmail({
        firstName,
        senderFirstName,
        message,
        type,
      }),
    });

    return NextResponse.json({ success: true, data: data });
  } catch (error: any) {
    console.error("Email sending failed", error); // ✅ log more detail
    return NextResponse.json(
      { success: false, error: error.message || "Unknown error" },
      { status: 500 }
    );
  }
}
