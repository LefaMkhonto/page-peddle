import { Resend } from "resend";
import WelcomeEmail from "@/src/emails/welcome";
import orderBookEmail from "@/src/emails/orderBook";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const {
      buyerName,
      orderNumber,
      imagesrc,
      title,
      Isbn,
      school,
      sellerName,
      sellerEmail,
      email,
      bookID,
    } = await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Book order complete",
      react: orderBookEmail({
        buyerName,
        orderNumber,
        imagesrc,
        title,
        Isbn,
        school,
        sellerEmail,
        sellerName,
        bookID,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
