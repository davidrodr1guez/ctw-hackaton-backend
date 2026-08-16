import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { login } from "@/server/auth";

const nextAuth = NextAuth({
  secret: process.env.NEXTAUTH_SECRET ?? "dev-secret-change-me",
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(credentials) {
        try {
          const { actor } = login(String(credentials?.email), String(credentials?.password));
          return { id: actor.id, email: actor.email, name: actor.role };
        } catch {
          return null;
        }
      },
    }),
  ],
});

export const { GET, POST } = nextAuth.handlers;
