import EmailFooter from "@/components/email/EmailFooter";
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
  Row,
  Column,
  Tailwind,
} from "@react-email/components";
import * as React from "react";

interface deliveredBookProps {
  buyerName: string;
  orderNumber: string;
  imagesrc: string;
  title: string;
  school: string;
  Isbn: string;
  sellerName: string;
  sellerEmail: string;
}

// const baseUrl = process.env.VERCEL_URL
//   ? `https://${process.env.VERCEL_URL}`
//   : "https://i.postimg.cc";
const baseUrl = "https://i.postimg.cc";

export const deliveredBookEmail = ({
  buyerName,
  orderNumber,
  imagesrc,
  title,
  school,
  Isbn,
  sellerEmail,
  sellerName,
}: deliveredBookProps) => (
  <Html>
    <Head />
    <Tailwind>
      <Preview>Thank you for choosing PagePeddle.</Preview>
      <Body style={main}>
        <Container style={container}>
          <Img
            src={`${process.env.NEXT_PUBLIC_BASE_URL}/Logo-draft.png`}
            width="160"
            alt="PagePeddle Logo"
            style={logo}
          />
          <Hr style={hr} />
          <Text style={paragraph}>Hi, {buyerName}</Text>
          <Text style={paragraph}>
            We hope that you enjoy the book that you have ordered
          </Text>
          <Text style={communication}>Order Number: {orderNumber}</Text>
          <Text className="text-[#525f7f] text-xl text-center">{title}</Text>
          <Img
            className=" mx-auto"
            src={imagesrc}
            alt="Textbook front cover"
            width="180px"
          />
          <Text className=" text-lg text-center text-[#525f7f]">
            ISBN: {Isbn}
          </Text>
          <Section>
            <Text style={communication}>
              From: {sellerName}
              <br />
              Email: {sellerEmail}
            </Text>
            <Text style={paragraph}>
              Please recommend the platform to others especially if you enjoyed
              the process.
            </Text>
          </Section>
          <Section style={btnContainer}>
            <Button style={button} href="https://google.com">
              Transaction details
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

deliveredBookEmail.PreviewProps = {
  buyerName: "Alan",
  orderNumber: "SAFD123FSFF",
  imagesrc: `${baseUrl}/zvn8NpxW/Extra-Cash.png`,
  title: "Perry's Chemical Engineers' Handbook",
  Isbn: "0-07-049841-590000",
  sellerEmail: "banelem101@gmail.com",
  sellerName: "Bannister",
} as deliveredBookProps;

export default deliveredBookEmail;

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
  fontSize: "32px",
  lineHeight: "26px",
  fontWeight: "bold",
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

const paddingX = {
  paddingLeft: "40px",
  paddingRight: "40px",
};

const btnContainer = {
  textAlign: "center" as const,
};

const button = {
  backgroundColor: "#16a34a", //change to pagepeddle color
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
