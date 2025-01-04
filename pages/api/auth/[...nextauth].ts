import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import { XataAdapter } from "@next-auth/xata-adapter";
import { NextAuthOptions, User, getServerSession } from "next-auth";
// When you ran `xata init` it created a `src/xata.ts` that exports the client
import { XataClient, getXataClient } from "../../../src/xata";
const client = new XataClient();
const xata = getXataClient();

export default NextAuth({
  adapter: XataAdapter(client),
  // secret: process.env.NEXTAUTH_SECRET,
  secret: "page_peddle",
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

        const dbUser = await xata.db.nextauth_users
          .filter({
            email: credentials.email,
          })
          .getFirst();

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
