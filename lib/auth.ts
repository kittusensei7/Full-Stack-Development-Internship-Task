import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import GoogleProvider from "next-auth/providers/google";
import { db } from "./db";
import bcrypt from "bcryptjs";
import { Role } from "@prisma/client";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || "",
      authorization: {
        params: {
          prompt: "consent",
          access_type: "offline",
          response_type: "code"
        }
      }
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error("Invalid credentials entered");
        }

        try {
          const user = await db.user.findUnique({
            where: { email: credentials.email },
          });

          if (!user || !user.password) {
            throw new Error("No user found with this email");
          }

          const isValid = await bcrypt.compare(credentials.password, user.password);

          if (!isValid) {
            throw new Error("Incorrect password. Please try again");
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            image: user.image,
          };
        } catch (error: any) {
          console.error("[NEXTAUTH AUTHORIZE] DB credentials lookup error:", error);
          throw new Error(error.message || "Authentication system is currently undergoing maintenance");
        }
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account, profile }) {
      // If it's a Google OAuth sign-in, check if user exists or create them
      if (account?.provider === "google") {
        if (!user.email) return false;
        
        try {
          const existingUser = await db.user.findUnique({
            where: { email: user.email }
          });
          
          if (!existingUser) {
            // If first user, make admin, else standard user
            const count = await db.user.count();
            await db.user.create({
              data: {
                email: user.email,
                name: user.name,
                image: user.image,
                role: count === 0 ? Role.ADMIN : Role.USER,
              }
            });
          }
        } catch (error) {
          console.warn("[NEXTAUTH SIGNIN] DB operation failed, signing in with default permissions:", error);
        }
      }
      return true;
    },
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || Role.USER;
      }
      
      // Handle dynamic session updates if user changes their profile
      if (trigger === "update" && session) {
        return { ...token, ...session.user };
      }

      // Fetch latest role from DB to avoid session drift
      if (token.email) {
        try {
          const dbUser = await db.user.findUnique({
            where: { email: token.email },
            select: { role: true, id: true }
          });
          if (dbUser) {
            token.role = dbUser.role;
            token.id = dbUser.id;
          }
        } catch (error) {
          console.warn("[NEXTAUTH JWT] Bypassing active DB fetch, utilizing cached values:", error);
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role as Role;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  secret: process.env.NEXTAUTH_SECRET,
};
