import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { XataAdapter } from "@next-auth/xata-adapter";
import { DrizzleAdapter } from "@auth/drizzle-adapter";
import { db } from "../../../src/drizzle/db/schema";
import { NextAuthOptions, User, getServerSession } from "next-auth";

import { users } from "@/src/drizzle/db/schema";
import { eq, and } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";

// --------------------
// Database Client
// --------------------

// Disable prepare because Supabase uses transaction pooling
const client = postgres(process.env.DATABASE_URL!, { prepare: false });
const db1 = drizzle(client);

export default NextAuth({
  adapter: DrizzleAdapter(db),
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    CredentialsProvider({
      name: "Sign in",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "example@example.com",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials || !credentials.email || !credentials.password)
          return null;

        const dbUser = await db1
          .select()
          .from(users)
          .where(eq(users.email, credentials.email))
          .limit(1)
          .then((res) => res[0]);

        //encrypt passswords here for production
        if (dbUser && dbUser.password === credentials.password) {
          const { password, id, ...dbUserWithoutPassword } = dbUser;
          return dbUserWithoutPassword as unknown as User;
        }
        return null;
      },
    }),
  ],
});
