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

interface ChatEmailProps {
  firstName: string;
  message: string;
  senderFirstName: string;
  type: "text" | "image";
}

const baseUrl = "https://i.postimg.cc";

export const ChatEmail = ({
  firstName,
  message,
  senderFirstName,
  type,
}: ChatEmailProps) => (
  <Html>
    <Head />
    <Preview>Incoming message from {senderFirstName}</Preview>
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
          <Text style={paragraph}>Incoming message from {senderFirstName}</Text>
          {type === "text" && (
            <Text style={messageText}>&ldquo;{message}&rdquo;</Text>
          )}
          {type === "image" && (
            <div style={imageContainer}>
              <Text style={messageText}>An image was sent</Text>
            </div>
          )}

          <Section style={btnContainer}>
            <Button
              style={button}
              href={`${process.env.NEXT_PUBLIC_BASE_URL}/chat/conversations`}
            >
              Respond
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

ChatEmail.PreviewProps = {
  firstName: "Alan",
  message: "hello world",
  senderFirstName: "Ben",
} as ChatEmailProps;

export default ChatEmail;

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

const paragraph = {
  fontSize: "16px",
  lineHeight: "26px",
};

const messageText = {
  fontSize: "16px",
  lineHeight: "26px",
  color: "#6b7280", // Slight gray color
  fontStyle: "italic",
};

const imageContainer = {
  backgroundColor: "#f3f4f6", // Slight gray background
  padding: "10px",
  borderRadius: "8px",
  textAlign: "center" as const,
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
