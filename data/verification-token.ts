import { verificationTokens } from "@/src/drizzle/db/schema";
import { eq } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db = drizzle(client);

export const getVerificationTokenByEmail = async (email: string) => {
  try {
    const verificationToken = await db
      .select()
      .from(verificationTokens)
      .where(eq(verificationTokens.identifier, email))
      .limit(1)
      .then((res) => res[0]);

    return verificationToken;
  } catch {
    return null;
  }
};
export const getVerificationTokenByToken = async (token: string) => {
  try {
    const verificationToken = await db
      .select()
      .from(verificationTokens)
      .where(eq(verificationTokens.token, token))
      .limit(1)
      .then((res) => res[0]);
      
    return verificationToken;
  } catch {
    return null;
  }
};
