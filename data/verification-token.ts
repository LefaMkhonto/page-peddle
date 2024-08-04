import { getXataClient } from "@/src/xata";
const xata = getXataClient();

export const getVerificationTokenByEmail = async (email: string) => {
  try {
    const verificationToken = await xata.db.nextauth_verificationTokens
      .filter({
        identifier: email,
      })
      .getFirst();

    return verificationToken;
  } catch {
    return null;
  }
};
export const getVerificationTokenByToken = async (token: string) => {
  try {
    const verificationToken = await xata.db.nextauth_verificationTokens
      .filter({
        token: token,
      })
      .getFirst();

    return verificationToken;
  } catch {
    return null;
  }
};
