import { Resend } from "resend";
import WelcomeEmail from "@/src/emails/welcome";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { firstName } = await request.json();
    const data = await resend.emails.send({
      from: "onboarding@resend.dev",
      to: ["mkhontolefa90@gmail.com"],
      subject: "Hello world",
      react: WelcomeEmail({
        firstName,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
