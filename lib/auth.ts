import { NextAuthOptions, User } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
// import { XataClient, getXataClient } from "@/src/xata";
// import { XataAdapter } from "@next-auth/xata-adapter";

const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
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

        // const dbUser = await xata.db.nextauth_users
        //   .filter({
        //     email: credentials.email,
        //   })
        //   .getFirst();

        const res = await fetch(
          `${baseUrl}/api/database/user/getUserByEmail?email=${credentials.email}`
        );
        const data = await res.json();
        if (data.success !== true) {
          throw new Error(data.error || "Failed to get user data");
        }

        const dbUser = data.data;

        if (dbUser && dbUser.password === credentials.password) {
          const { password, id, ...dbUserWithoutPassword } = dbUser;
          return dbUserWithoutPassword as unknown as User;
        }
        return null;
      },
    }),
  ],
};
