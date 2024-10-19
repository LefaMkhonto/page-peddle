import { getVerificationTokenByEmail } from "@/data/verification-token";
import { getPasswordResetTokenByToken } from "@/data/password-reset-token";
import { getPasswordResetTokenByEmail } from "@/data/password-reset-token";
import { v4 as uuidv4 } from "uuid";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const generatePasswordResetToken = async (email: string) => {
  const token = uuidv4();
  const expires = new Date(new Date().getTime() + 3600 * 1000);
  const existingToken = await getPasswordResetTokenByEmail(email);

  if (existingToken) {
    await xata.db.PasswordResetToken.delete(existingToken.id);
  }
  const resetToken = xata.db.PasswordResetToken.create({
    email: email,
    token: token,
    expires: expires,
  });
  return resetToken;
};

export const generateVerificationToken = async (email: string) => {
  const token = uuidv4();
  const expires = new Date(new Date().getTime() + 3600 * 1000);

  const existingToken = await getVerificationTokenByEmail(email);

  if (existingToken) {
    await xata.db.nextauth_verificationTokens.delete(existingToken.id);
  }

  const verificationToken = await xata.db.nextauth_verificationTokens.create({
    identifier: email,
    token: token,
    expires: expires,
  });

  return verificationToken;
};
