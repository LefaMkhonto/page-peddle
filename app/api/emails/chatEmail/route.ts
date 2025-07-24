import { Resend } from "resend";
import ChatEmail from "@/src/emails/chatEmail";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { firstName, email, senderFirstName, message, type } =
      await request.json();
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

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
