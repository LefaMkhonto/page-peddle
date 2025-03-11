import EmailFooter from "@/components/email/EmailFooter";
import {
  Body,
  Button,
  Container,
  Head,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
  Tailwind,
} from "@react-email/components";
import * as React from "react";

interface removeBookEmailProps {
  sellerName: string;
  imagesrc: string;
  title: string;
  school: string;
  Isbn: string;
}

// const baseUrl = process.env.VERCEL_URL
//   ? `https://${process.env.VERCEL_URL}`
//   : "https://i.postimg.cc";

const baseUrl = "https://i.postimg.cc";

export const removeBookEmail = ({
  sellerName,
  imagesrc,
  title,
  school,
  Isbn,
}: removeBookEmailProps) => (
  <Html>
    <Head />
    <Preview>Notice of Book Removal.</Preview>
    <Tailwind>
      <Body style={main}>
        <Container style={container}>
          <Section>
            <Img
              // src={`${baseUrl}/L8sKQHFj/Logo-Draft.png`}
              src={`${process.env.NEXT_PUBLIC_BASE_URL}/PPLogo.png`}
              width="160"
              alt="PagePeddle Logo"
              style={logo}
            />
            <Hr style={hr} />
            <Text style={paragraph}>Hi, {sellerName}</Text>
            <Text style={paragraph}>
              The book with the details below has been removed.{" "}
            </Text>
            <Text className="text-[#525f7f] text-2xl text-center">{title}</Text>
            <Img
              className=" mx-auto"
              src={imagesrc}
              alt="Textbook front cover"
              width="180px"
            />
            <Text className=" text-xl text-center text-[#525f7f]">
              ISBN: {Isbn}
            </Text>
            <Hr style={hr} />
            <Text style={paragraph}>
              Your book will no longer be available on the PagePeddle market.
            </Text>
            <Button
              style={button}
              href={`${process.env.NEXT_PUBLIC_BASE_URL}/upload-books`}
            >
              Upload another book
            </Button>
            <Text style={paragraph}>
              Best,
              <br />
              The PagePeddle team
            </Text>
            <Hr style={hr} />
            <EmailFooter />
          </Section>
        </Container>
      </Body>
    </Tailwind>
  </Html>
);

removeBookEmail.PreviewProps = {
  sellerName: "Alan",
  imagesrc: `${baseUrl}/zvn8NpxW/Extra-Cash.png`,
  title: "Perry's Chemical Engineers' Handbook",
  Isbn: "0-07-049841-590000",
} as removeBookEmailProps;

export default removeBookEmail;

const main = {
  // backgroundColor: "#f6f9fc",
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Ubuntu,sans-serif',
};

const logo = {
  margin: "0 auto",
};

const container = {
  // backgroundColor: "#ffffff",
  margin: "0 auto",
  padding: "20px 0 48px",
};

const box = {
  padding: "0 48px",
};

const hr = {
  borderColor: "#cccccc",
  margin: "20px 0",
};

const paragraph = {
  // color: "#525f7f",

  fontSize: "16px",
  lineHeight: "24px",
  textAlign: "left" as const,
};

const anchor = {
  color: "#556cd6",
};

const button = {
  backgroundColor: "#16a34a",
  borderRadius: "3px",
  color: "#fff",
  fontSize: "16px",
  // fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  padding: "12px",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  lineHeight: "16px",
};
