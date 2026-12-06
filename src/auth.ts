import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { db } from "@/prisma/db";
import { verifyCredentials } from "@/services/auth/login";
import { LoginSchema } from "./lib/validations/auth/login";

export const { auth, signIn, signOut, handlers } = NextAuth({
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;
        return verifyCredentials(parsed.data.email, parsed.data.password);
      },
    }),
    Google,
  ],
  callbacks: {
    async signIn({ account, profile }) {
      if (account?.provider === "google") {
        return profile?.email_verified === true && !!profile.email;
      }
      return true;
    },
    async jwt({ token, user, account, profile }) {
      if (account?.provider === "google" && profile?.email) {
        const dbUser = await db.orm.public.users.upsert({
          create: {
            email: profile.email,
            name: profile.name ?? profile.email.split("@")[0],
            role: "customer",
          },
          update: {},
          conflictOn: { email: profile.email },
        });
        token.id = String(dbUser.id);
        token.role = dbUser.role;
        return token;
      }
      if (user) {
        token.id = String(user.id);
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      return session;
    },
  },
});
