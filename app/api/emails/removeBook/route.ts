import { Resend } from "resend";
import removeBookEmail from "@/src/emails/removeBook";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { sellerName, imagesrc, title, Isbn, school, email } =
      await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Book removal",
      react: removeBookEmail({
        sellerName,
        imagesrc,
        title,
        Isbn,
        school,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
