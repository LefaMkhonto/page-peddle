import { Resend } from "resend";
import cancelTransactionBuyerEmail from "@/src/emails/cancelTransactionBuyer";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { buyerName, orderNumber, imagesrc, title, Isbn, school, email } =
      await request.json();
    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Cancellation complete",
      react: cancelTransactionBuyerEmail({
        buyerName,
        orderNumber,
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
