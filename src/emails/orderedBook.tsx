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
  Row,
  Column,
  Tailwind,
} from "@react-email/components";
import * as React from "react";

interface orderBookProps {
  merchantName: string;
  imagesrc: string;
  title: string;
  school: string;
  Isbn: string;
  buyerName: string;
  buyerEmail: string;
  bookID: string;
}

// const baseUrl = process.env.VERCEL_URL
//   ? `https://${process.env.VERCEL_URL}`
//   : "https://i.postimg.cc";

const baseUrl = "https://i.postimg.cc";

export const orderedBookEmail = ({
  merchantName,
  imagesrc,
  title,
  school,
  Isbn,
  buyerEmail,
  buyerName,
  bookID,
}: orderBookProps) => (
  <Html>
    <Head />
    <Preview>A book you have uploaded has been ordered</Preview>
    <Tailwind>
      <Body style={main}>
        <Container style={container}>
          <Section>
            <Img
              // src={`${baseUrl}/L8sKQHFj/Logo-Draft.png`}
              src={`${process.env.NEXT_PUBLIC_BASE_URL}/PPLogo.png`}
              width="150"
              alt="PagePeddle Logo"
              style={logo}
            />
            <Hr style={hr} />
            <Text style={paragraph}>
              Hi, {merchantName} <br /> Your book has been sold on our platform.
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
            <Section>
              <Text style={communication}>Sold to: {buyerName}</Text>
              <Text style={paragraph}>
                Use the{" "}
                <Link
                  href={`${process.env.NEXT_PUBLIC_BASE_URL}/chat/conversations`}
                  className="underline"
                >
                  chat
                </Link>{" "}
                function on our platform to communicate about the delivering of
                the book you have sold.
              </Text>
            </Section>
            <Section style={btnContainer}>
              <Button
                style={button}
                href={`${process.env.NEXT_PUBLIC_BASE_URL}/uploaded-books/${bookID}`}
              >
                Transaction details
              </Button>
            </Section>
            <Text style={paragraph}>
              Best,
              <br />
              The PagePeddle team
            </Text>
            <Hr style={hr} />
            <Text style={footer}>The ends</Text>
          </Section>
        </Container>
      </Body>
    </Tailwind>
  </Html>
);

orderedBookEmail.PreviewProps = {
  merchantName: "Alan",
  imagesrc: `${baseUrl}/zvn8NpxW/Extra-Cash.png`,
  title: "Perry's Chemical Engineers' Handbook",
  Isbn: "0-07-049841-590000",
  school: "University of the Witwatersrand",
  buyerEmail: "mkhontolefa90@gmail.com",
  buyerName: "Dollar",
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
