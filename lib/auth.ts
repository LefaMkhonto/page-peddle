import { NextAuthOptions, User, getServerSession } from "next-auth";

import { useSession } from "next-auth/react";
import CredentialsProvider from "next-auth/providers/credentials";
import { XataClient, getXataClient } from "@/src/xata";
import { XataAdapter } from "@next-auth/xata-adapter";

const xata = getXataClient();
const client = new XataClient();
export const authConfig: NextAuthOptions = {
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
};
