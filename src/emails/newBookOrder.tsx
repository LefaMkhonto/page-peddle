import EmailFooter from "@/components/email/EmailFooter";

import * as React from "react";

// filepath: c:\Users\User\Desktop\Coding practice\NextJs\page-peddle\page-peddle\src\emails\newBookOrder.tsx
import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Preview,
  Section,
  Text,
  Link,
  Tailwind,
} from "@react-email/components";

interface BookItem {
  isbn: string;
  title: string;
  imageUrl: string;
  price: number;
  quantity: number;
}

interface newBookOrderProps {
  buyerName: string;
  orderNumber: string;
  books: BookItem[];
  subtotal: number;
  deliveryFee: number;
  transactionFee: number;
  total: number;
  orderId: string;
}

const baseUrl = "https://i.postimg.cc";

export const newBookOrderEmail = ({
  buyerName,
  orderNumber,
  books,
  subtotal,
  deliveryFee,
  transactionFee,
  total,
  orderId,
}: newBookOrderProps) => (
  <Html>
    <Head />
    <Tailwind>
      <Preview>Your PagePeddle Order Confirmation</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img
            src={`${process.env.NEXT_PUBLIC_BASE_URL}/PPLogo.png`}
            width="150"
            alt="PagePeddle Logo"
            style={logo}
          />
          <Hr style={hr} />
          <Text style={paragraph}>Hi, {buyerName}</Text>
          <Text style={communication}>Order Number: {orderNumber}</Text>
          <Text style={heading}>Order Summary</Text>

          <Section style={booksContainer}>
            {books.map((book) => (
              <div key={book.isbn} style={bookItem}>
                <Img
                  src={book.imageUrl}
                  alt={book.title}
                  width="100"
                  style={bookImage}
                />
                <div style={bookDetails}>
                  <Text style={bookTitle}>{book.title}</Text>
                  <Text style={bookIsbn}>ISBN: {book.isbn}</Text>
                  <Text style={bookPrice}>
                    R{(book.price * book.quantity).toFixed(2)} (Qty:{" "}
                    {book.quantity})
                  </Text>
                </div>
              </div>
            ))}
          </Section>

          <Hr style={hr} />

          <Section style={priceBreakdown}>
            <div style={priceRow}>
              <Text style={priceLabel}>Subtotal:</Text>
              <Text style={priceValue}>R{subtotal.toFixed(2)}</Text>
            </div>
            <div style={priceRow}>
              <Text style={priceLabel}>Delivery Fee:</Text>
              <Text style={priceValue}>R{deliveryFee.toFixed(2)}</Text>
            </div>
            <div style={priceRow}>
              <Text style={priceLabel}>Transaction Fee:</Text>
              <Text style={priceValue}>R{transactionFee.toFixed(2)}</Text>
            </div>
            <Hr style={hr} />
            <div style={{ ...priceRow, paddingTop: "10px" }}>
              <Text style={totalLabel}>Total</Text>
              <Text style={totalValue}>R{total.toFixed(2)}</Text>
            </div>
          </Section>

          <Section style={btnContainer}>
            <Button
              style={button}
              href={`${process.env.NEXT_PUBLIC_BASE_URL}/ordered-new-books/${orderId}`}
            >
              View Order Details
            </Button>
          </Section>

          <Text style={paragraph}>
            Best,
            <br />
            The PagePeddle team
          </Text>
          <Hr style={hr} />
          <EmailFooter />
        </Container>
      </Body>
    </Tailwind>
  </Html>
);

newBookOrderEmail.PreviewProps = {
  buyerName: "John",
  orderNumber: "ORD123456789",
  books: [
    {
      isbn: "0-07-049841-5",
      title: "Perry's Chemical Engineers' Handbook",
      imageUrl: `${baseUrl}/zvn8NpxW/Extra-Cash.png`,
      price: 450.0,
      quantity: 1,
    },
    {
      isbn: "978-0-13-468599-1",
      title: "Clean Code",
      imageUrl: `${baseUrl}/zvn8NpxW/Extra-Cash.png`,
      price: 350.0,
      quantity: 1,
    },
  ],
  subtotal: 800.0,
  deliveryFee: 80.0,
  transactionFee: 11.5,
  total: 891.5,
  orderId: "ORD123456789",
} as newBookOrderProps;

export default newBookOrderEmail;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
};

const logo = {
  margin: "0 auto",
};

const heading = {
  fontSize: "24px",
  lineHeight: "32px",
  fontWeight: "bold",
  marginTop: "16px",
  marginBottom: "12px",
};

const communication = {
  fontSize: "16px",
  lineHeight: "20px",
  fontWeight: "bold",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
};

const booksContainer = {
  marginTop: "20px",
  marginBottom: "20px",
};

const bookItem = {
  display: "flex",
  gap: "24px",
  marginBottom: "20px",
  borderBottom: "1px solid #e5e7eb",
  paddingBottom: "16px",
  alignItems: "flex-start" as const,
};

const bookImage: React.CSSProperties = {
  borderRadius: "4px",
  objectFit: "cover" as React.CSSProperties["objectFit"],
};

const bookDetails = {
  flex: 1,
};

const bookTitle = {
  fontSize: "16px",
  fontWeight: "600",
  margin: "0 0 8px 0",
};

const bookIsbn = {
  fontSize: "14px",
  color: "#6b7280",
  margin: "0 0 8px 0",
};

const bookPrice = {
  fontSize: "16px",
  fontWeight: "bold",
  color: "#111827",
  margin: "0",
};

const priceBreakdown = {
  marginTop: "20px",
  marginBottom: "20px",
};

const priceRow = {
  display: "flex",
  justifyContent: "space-between",
  marginBottom: "16px",
  paddingRight: "20px",
};

const priceLabel = {
  fontSize: "14px",
  color: "#4b5563",
  margin: "0",
};

const priceValue = {
  fontSize: "14px",
  fontWeight: "600",
  color: "#111827",
  margin: "0",
};

const totalLabel = {
  fontSize: "16px",
  fontWeight: "bold",
  color: "#111827",
  margin: "0",
};

const totalValue = {
  fontSize: "18px",
  fontWeight: "bold",
  color: "#16a34a",
  margin: "0",
};

const btnContainer = {
  textAlign: "center" as const,
  marginTop: "20px",
};

const button = {
  backgroundColor: "#16a34a",
  borderRadius: "3px",
  color: "#fff",
  fontSize: "16px",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  padding: "12px",
};

const hr = {
  borderColor: "#cccccc",
  margin: "20px 0",
};
