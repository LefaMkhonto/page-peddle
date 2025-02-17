import { Resend } from "resend";
import orderedBookEmail from "@/src/emails/orderedBook";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const {
      buyerName,
      buyerEmail,
      imagesrc,
      title,
      Isbn,
      school,
      merchantName,
      email,
      bookID,
    } = await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Book order complete",
      react: orderedBookEmail({
        buyerName,
        buyerEmail,
        imagesrc,
        title,
        Isbn,
        school,
        merchantName,
        bookID,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
