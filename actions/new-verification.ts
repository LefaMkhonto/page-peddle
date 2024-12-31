"use server";

import { getVerificationTokenByEmail } from "@/data/verification-token";
import { getVerificationTokenByToken } from "@/data/verification-token";
import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const newVerification = async (token: any) => {
  const existingToken = await getVerificationTokenByToken(token);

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

  const existingUser = await xata.db.nextauth_users
    .filter({
      email: existingToken.identifier?.toLowerCase(),
    })
    .getFirst();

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
