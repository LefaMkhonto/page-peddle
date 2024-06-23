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
} from "@react-email/components";
import * as React from "react";

interface deliveredBookProps {
  buyerName: string;
  orderNumber: string;
  imagesrc: string;
  title: string;
  school: string;
  Isbn: number;
  sellerName: string;
  sellerEmail: string;
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "";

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
    <Preview>Thank you for choosing PagePeddle.</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img
          src={`${baseUrl}/static/koala-logo.png`}
          width="170"
          height="50"
          alt="Koala"
          style={logo}
        />
        <Text style={paragraph}>Hi, {buyerName}</Text>
        <Text style={paragraph}>
          We hope that you enjoy the book that you have ordered
        </Text>
        <Text style={communication}>Order Number: {orderNumber}</Text>
        <Section
          style={{ ...paddingX, paddingTop: "40px", paddingBottom: "40px" }}
        >
          <Row>
            <Column>
              <Img
                src={imagesrc}
                alt="Textbook front cover"
                style={{ float: "left" }}
                width="260px"
              />
            </Column>
            <Column style={{ verticalAlign: "top", paddingLeft: "12px" }}>
              <Text style={{ ...paragraph, fontWeight: "500" }}>{title}</Text>
              <Text style={paragraph}>ISBN-{Isbn}</Text>
              <Text style={paragraph}>{school}</Text>
            </Column>
          </Row>
        </Section>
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
          The Page Peddle team
        </Text>
        <Hr style={hr} />
        <Text style={footer}>The ends</Text>
      </Container>
    </Body>
  </Html>
);

deliveredBookEmail.PreviewProps = {
  buyerName: "Alan",
  orderNumber: "SAFD123FSFF",
  imagesrc: "public/next.svg",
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
