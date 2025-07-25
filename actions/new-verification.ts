"use server";

import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const newVerification = async (token: any) => {
  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const response = await fetch(
    `https://pagepeddle.co.za/api/database/tokens/getVerificationTokenByToken?token=${token}`
  );
  const info = await response.json();

  if (info.success != true) {
    console.error("Error:", info.error);
  }

  const existingToken = info.data;

  if (!existingToken) {
    return { error: "Token does not exist!" };
  } else {
    if (existingToken.expires) {
      const hasExpired = new Date(existingToken.expires) < new Date();
      if (hasExpired) {
        return { error: "Token has expired" };
      }
    } else {
      return { error: "Token expiry date is invalid" };
    }
  }

  const res = await fetch(
    `https://pagepeddle.co.za/api/database/user/getUserByEmail?email=${existingToken.identifier.toLowerCase()}`
  );
  const data = await res.json();

  if (data.success != true) {
    console.error("Error:", data.error);
  }

  const existingUser = data.data;

  if (!existingUser) {
    return { error: "Email does not exist" };
  }

  const updatedUser = await xata.db.nextauth_users.update(existingUser.id, {
    emailVerified: new Date(),
    email: existingToken.identifier?.toLowerCase(),
  });

  if (updatedUser) {
    return { success: "Email verified" };
  }

  await xata.db.nextauth_verificationTokens.delete(existingToken.id);

  return { success: "Email verified" };
};
