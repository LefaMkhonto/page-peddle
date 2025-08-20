import { Resend } from "resend";
import WelcomeEmail from "@/src/emails/welcome";
import BookNotFoundEmail from "@/src/emails/bookNotFound";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { isbn, title, userEmail, email } = await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Book Not found on Google API",
      react: BookNotFoundEmail({
        isbn,
        title,
        userEmail,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
