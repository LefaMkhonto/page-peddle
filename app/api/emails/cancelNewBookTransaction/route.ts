import { Resend } from "resend";
import { cancelNewBookTransactionEmail } from "@/src/emails/cancelNewBookTransaction";

// filepath: c:\Users\User\Desktop\Coding practice\NextJs\page-peddle\page-peddle\app\api\emails\cancelNewBookTransaction\route.ts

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
      email,
    } = await request.json();

    const data = await resend.emails.send({
      from: "Page Peddle <admin@pagepeddle.co.za>",
      to: [email],
      subject: "Order Cancellation Confirmation",
      react: cancelNewBookTransactionEmail({
        buyerName,
        orderNumber,
        books,
        subtotal,
        deliveryFee,
        transactionFee,
        total,
      }),
    });

    return Response.json(data);
  } catch (error) {
    return Response.json({ error });
  }
}
