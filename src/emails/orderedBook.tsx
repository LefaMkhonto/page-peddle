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

interface orderBookProps {
  merchantName: string;
  imagesrc: string;
  title: string;
  school: string;
  Isbn: number;
  buyerName: string;
  buyerEmail: string;
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : "";

export const orderedBookEmail = ({
  merchantName,
  imagesrc,
  title,
  school,
  Isbn,
  buyerEmail,
  buyerName,
}: orderBookProps) => (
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
        <Text style={paragraph}>
          Hi, {merchantName} <br /> Your book has been sold on our platform.
        </Text>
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
            Sold to: {buyerName}
            <br />
            Email: {buyerEmail}
          </Text>
          <Text style={paragraph}>
            Use the email provided above to communicate about the delivering of
            the book you sold.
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

orderedBookEmail.PreviewProps = {
  merchantName: "Alan",
  imagesrc: "public/next.svg",
} as orderBookProps;

export default orderedBookEmail;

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
