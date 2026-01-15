import { Resend } from "resend";
import newBookOrderEmail from "@/src/emails/newBookOrder";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const {
      buyerName,
      orderNumber,
      books,
      subtotal,
      deliveryFee,
      transactionFee,
      total,
      orderId,
      email,
    } = await request.json();

    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "New Book Order Confirmation",
      react: newBookOrderEmail({
        buyerName,
        orderNumber,
        books,
        subtotal,
        deliveryFee,
        transactionFee,
        total,
        orderId,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
