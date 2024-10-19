import { Resend } from "resend";
const resend = new Resend(process.env.RESEND_API_KEY);

export const sendVerificationEmail = async (email: string, token: any) => {
  const confirmLink =
    // Change this URL to be the dynamic link for production
    "http://localhost:3000/new-verification?token=" + token;

  await resend.emails.send({
    from: "onboarding@resend.dev",
    to: email,
    subject: "Confirm your email",
    html: `<p>Click <a href="${confirmLink}">here</a> to confirm your email.</p>`,
  });
};
export const sendPasswordResetEmail = async (email: string, token: any) => {
  const confirmLink =
    // Change this URL to be the dynamic link for production
    "http://localhost:3000/new-password?token=" + token;

  await resend.emails.send({
    from: "onboarding@resend.dev",
    to: email,
    subject: "ResetPassword",
    html: `<p>Click <a href="${confirmLink}">here</a> to reset your password.</p>`,
  });
};
