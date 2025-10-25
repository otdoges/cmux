import { BetterAuth } from "@convex-dev/better-auth";
import { components } from "./_generated/api";
import { env } from "../_shared/convex-env";

// Better Auth configuration for Convex
export const betterAuth = new BetterAuth(components.betterAuth, {
  database: {
    type: "convex",
  },
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    github: {
      clientId: env.GITHUB_CLIENT_ID ?? "",
      clientSecret: env.GITHUB_CLIENT_SECRET ?? "",
      enabled: !!(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET),
    },
    google: {
      clientId: env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: env.GOOGLE_CLIENT_SECRET ?? "",
      enabled: !!(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET),
    },
  },
  trustedOrigins: [
    env.NEXT_PUBLIC_WWW_ORIGIN ?? "http://localhost:9779",
    env.NEXT_PUBLIC_CLIENT_ORIGIN ?? "http://localhost:5173",
  ],
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BETTER_AUTH_BASE_URL ?? env.NEXT_PUBLIC_CONVEX_URL,
});
