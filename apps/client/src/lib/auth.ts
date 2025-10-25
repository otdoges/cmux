import { createAuthClient } from "better-auth/react";
import { env } from "@/client-env";

/**
 * Better Auth client for the Electron app
 * This handles authentication state and API calls for the client
 */
export const authClient = createAuthClient({
  baseURL: env.NEXT_PUBLIC_CONVEX_URL + "/auth",
});

export type Session = typeof authClient.$Infer.Session;
