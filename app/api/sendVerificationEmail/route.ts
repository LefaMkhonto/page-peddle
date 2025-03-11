import { Resend } from "resend";
import sendVerificationEmail from "@/src/emails/sendVerificationEmail";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { token, email } = await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Confirmation email",
      react: sendVerificationEmail({
        token,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
