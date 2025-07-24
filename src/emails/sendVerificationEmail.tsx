import EmailFooter from "@/components/email/EmailFooter";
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
  Tailwind,
  Text,
} from "@react-email/components";
import * as React from "react";

interface sendVerificationEmailProps {
  token?: string;
}

// const baseUrl = process.env.VERCEL_URL
//   ? `https://${process.env.VERCEL_URL}`
//   : "https://i.postimg.cc";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

export const sendVerificationEmail = ({
  token,
}: sendVerificationEmailProps) => (
  <Html>
    <Head />
    <Preview>Confirm your email</Preview>
    <Tailwind>
      <Body style={main}>
        <Container style={container}>
          <Img
            // src={`${baseUrl}/L8sKQHFj/Logo-Draft.png`}
            src={`${baseUrl}/PPLogo.png`}
            width="150"
            alt="PagePeddle Logo"
            style={logo}
          />
          <Hr style={hr} />
          <Text className=" font-semibold" style={heading}>
            Email Verification
          </Text>
          <Section style={body}>
            <Text style={paragraph}>
              <Link
                // style={link}
                className=" text-[#16a34a] underline"
                href={
                  process.env.NEXT_PUBLIC_BASE_URL +
                  "/new-verification?token=" +
                  token
                }
              >
                Click here to confirm your email
              </Link>
            </Text>
            <Text style={paragraph}>
              If you didn&apos;t request this, please ignore this email.
            </Text>
          </Section>
          <Text style={paragraph}>
            Best,
            <br />
            PagePeddle Team
          </Text>
          <Hr style={hr} />
          <EmailFooter />
        </Container>
      </Body>
    </Tailwind>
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
  fontSize: "20px",
  marginTop: "28px",
};

const body = {
  // margin: "0",
};

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
};

const link = {
  color: "#16a34a",
};

const logo = {
  margin: "0 auto",
};

const hr = {
  borderColor: "#cccccc",
  margin: "20px 0",
};

const footer = {
  color: "#8898aa",
  fontSize: "12px",
  marginLeft: "4px",
};
