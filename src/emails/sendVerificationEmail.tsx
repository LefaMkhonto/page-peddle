import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Img,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";
import * as React from "react";

interface sendVerificationEmailProps {
  token?: string;
}

const baseUrl = process.env.VERCEL_URL
  ? `https://${process.env.NEXT_PUBLIC_BASE_URL}`
  : "";

export const sendVerificationEmail = ({
  token,
}: sendVerificationEmailProps) => (
  <Html>
    <Head />
    <Preview>Confirm your email</Preview>
    <Body style={main}>
      <Container style={container}>
        <Img
          src={`${process.env.NEXT_PUBLIC_BASE_URL}/static/raycast-logo.png`}
          width={48}
          height={48}
          alt="Raycast"
        />
        <Heading style={heading}>click the link to confirm your email.</Heading>
        <Section style={body}>
          <Text style={paragraph}>
            <Link
              style={link}
              href={
                process.env.NEXT_PUBLIC_BASE_URL +
                "/new-verification?token=" +
                token
              }
            >
              👉 Click here to sign in 👈
            </Link>
          </Text>
          <Text style={paragraph}>
            If you did not request this, please ignore this email.
          </Text>
        </Section>
        <Text style={paragraph}>
          Best,
          <br />- PagePeddle Team
        </Text>
        <Hr style={hr} />
        <Img
          src={`${process.env.NEXT_PUBLIC_BASE_URL}/static/raycast-logo.png`}
          width={32}
          height={32}
          style={{
            WebkitFilter: "grayscale(100%)",
            filter: "grayscale(100%)",
            margin: "20px 0",
          }}
        />
        <Text style={footer}>Raycast Technologies Inc.</Text>
        <Text style={footer}>
          2093 Philadelphia Pike #3222, Claymont, DE 19703
        </Text>
      </Container>
    </Body>
  </Html>
);

sendVerificationEmail.PreviewProps = {
  token: "https://pagepeddle.co.za",
} as sendVerificationEmailProps;

export default sendVerificationEmail;

const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
};

const container = {
  margin: "0 auto",
  padding: "20px 25px 48px",
  backgroundImage: 'url("/assets/raycast-bg.png")',
  backgroundPosition: "bottom",
  backgroundRepeat: "no-repeat, no-repeat",
};

const heading = {
  fontSize: "28px",
  fontWeight: "bold",
  marginTop: "48px",
};

const body = {
  margin: "24px 0",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
};

const link = {
  color: "#FF6363",
};

const hr = {
  borderColor: "#dddddd",
  marginTop: "48px",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  marginLeft: "4px",
};
