import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { PrismaClient } from "../generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { canSendEmail, sendTwoFactorCode } from "../email";

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function generateUniqueUsername(email: string) {
  const base =
    email
      .split("@")[0]
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "")
      .slice(0, 15) || "user";
  let candidate = base;
  while (await prisma.user.findUnique({ where: { username: candidate } })) {
    candidate = `${base}${Math.floor(1000 + Math.random() * 9000)}`;
  }
  return candidate;
}

// Better Auth hides sendOTP errors from the caller, so remember which requests
// failed and report them in the after hook.
const failedCodeRequests = new WeakSet<Request>();

export const auth = betterAuth({
  // Shown as the account name in authenticator apps.
  appName: "Twitter Clone",
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
  },
  user: {
    additionalFields: {
      username: {
        type: "string",
        required: false,
      },
      bio: {
        type: "string",
        required: false,
      },
      avatar: {
        type: "string",
        required: false,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const username =
            (user.username as string | undefined) ||
            (await generateUniqueUsername(user.email));
          return {
            data: {
              ...user,
              username,
              avatar: (user.avatar as string | undefined) ?? user.image,
              image: null,
            },
          };
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await prisma.user.findUnique({
            where: { id: session.userId },
            select: { email: true, username: true, avatar: true, image: true },
          });
          if (user && (!user.username || !user.avatar)) {
            await prisma.user.update({
              where: { id: session.userId },
              data: {
                username:
                  user.username || (await generateUniqueUsername(user.email)),
                avatar: user.avatar ?? user.image,
              },
            });
          }
        },
      },
    },
  },

  hooks: {
    after: createAuthMiddleware(async (ctx) => {
      if (ctx.request && failedCodeRequests.has(ctx.request)) {
        throw new APIError("BAD_GATEWAY", {
          code: "CODE_NOT_SENT",
          message:
            "We couldn't email your code. Try again or use another method.",
        });
      }
    }),
  },

  plugins: [
    twoFactor({
      otpOptions: {
        // Without sendOTP, sign-in doesn't offer emailed codes.
        sendOTP: canSendEmail
          ? async ({ user, otp }, ctx) => {
              try {
                await sendTwoFactorCode(user.email, otp);
              } catch (error) {
                if (ctx?.request) failedCodeRequests.add(ctx.request);
                throw error; // Better Auth logs it.
              }
            }
          : undefined,
        storeOTP: "encrypted",
      },
    }),
    nextCookies(), // must stay last
  ],
});

export type Session = typeof auth.$Infer.Session;
export type SessionUser = typeof auth.$Infer.Session.user;
