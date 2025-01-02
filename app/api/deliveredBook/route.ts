import { Resend } from "resend";
import deliveredBookEmail from "@/src/emails/deliveredBook";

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
    } = await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Book order complete",
      react: deliveredBookEmail({
        buyerName,
        orderNumber,
        imagesrc,
        title,
        Isbn,
        school,
        sellerEmail,
        sellerName,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
