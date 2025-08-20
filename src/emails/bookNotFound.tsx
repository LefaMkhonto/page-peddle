import EmailFooter from "@/components/email/EmailFooter";
import {
  Body,
  Button,
  Column,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Row,
  Section,
  Tailwind,
  Text,
} from "@react-email/components";
import * as React from "react";

interface BookNotFoundEmailProps {
  isbn: string;
  title: string;
  userEmail: string;
}

// const baseUrl = process.env.VERCEL_URL
//   ? `https://${process.env.VERCEL_URL}`
//   : "https://i.postimg.cc";

const baseUrl = "https://i.postimg.cc";

export const BookNotFoundEmail = ({
  isbn,
  title,
  userEmail,
}: BookNotFoundEmailProps) => (
  <Html>
    <Head />
    <Preview>Book not on Google API</Preview>
    <Tailwind>
      <Body style={main}>
        <Container style={container}>
          <Img
            // src={`${baseUrl}/L8sKQHFj/Logo-Draft.png`}
            src={`${process.env.NEXT_PUBLIC_BASE_URL}/PPLogo.png`}
            width="150"
            alt="PagePeddle Logo"
            style={logo}
          />
          <Hr style={hr} />
          <Text style={paragraph}>ISBN: {isbn}</Text>
          <Text style={paragraph}>Title: {title}</Text>
          <Text style={paragraph}>User Email: {userEmail}</Text>
          <Hr style={hr} />
          <EmailFooter />
        </Container>
      </Body>
    </Tailwind>
  </Html>
);

BookNotFoundEmail.PreviewProps = {
  isbn: "Alan",
} as BookNotFoundEmailProps;

export default BookNotFoundEmail;

const main = {
  // backgroundColor: "#f6f9fc",
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
  // padding: "20px 8px 48px",
  // backgroundColor: "#ffffff",
};

const logo = {
  margin: "0 auto",
};

const paragraph = {
  fontSize: "26px",
  lineHeight: "26px",
};

const btnContainer = {
  textAlign: "center" as const,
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

const footer = {
  color: "#8898aa",
  fontSize: "12px",
};
