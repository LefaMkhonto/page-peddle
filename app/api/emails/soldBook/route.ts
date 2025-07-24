import { Resend } from "resend";
import soldBookEmail from "@/src/emails/soldBook";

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
      email,
      bookID,
    } = await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Delivered Book",
      react: soldBookEmail({
        buyerName,
        orderNumber,
        imagesrc,
        title,
        Isbn,
        school,
        sellerName,
        bookID,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
