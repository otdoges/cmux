import type {
  GenericActionCtx,
  GenericMutationCtx,
  GenericQueryCtx,
} from "convex/server";
import type { DataModel } from "../convex/_generated/dataModel";
import { betterAuth } from "../convex/auth";

/**
 * Ensure the user is authenticated using Better Auth
 * Throws an error if not authenticated
 * Returns the authenticated user object
 */
export async function ensureAuth(
  ctx:
    | GenericQueryCtx<DataModel>
    | GenericMutationCtx<DataModel>
    | GenericActionCtx<DataModel>
) {
  const user = await betterAuth.getAuthUser(ctx);
  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

/**
 * Get the authenticated user ID
 * Throws an error if not authenticated
 */
export async function ensureAuthUserId(
  ctx:
    | GenericQueryCtx<DataModel>
    | GenericMutationCtx<DataModel>
    | GenericActionCtx<DataModel>
): Promise<string> {
  const userId = await betterAuth.getAuthUserId(ctx);
  if (!userId) {
    throw new Error("Unauthorized");
  }

  return userId;
}

/**
 * Get the authenticated user if available, or null if not authenticated
 */
export async function getAuthUser(
  ctx:
    | GenericQueryCtx<DataModel>
    | GenericMutationCtx<DataModel>
    | GenericActionCtx<DataModel>
) {
  return await betterAuth.getAuthUser(ctx);
}

/**
 * Get the authenticated user ID if available, or null if not authenticated
 */
export async function getAuthUserId(
  ctx:
    | GenericQueryCtx<DataModel>
    | GenericMutationCtx<DataModel>
    | GenericActionCtx<DataModel>
): Promise<string | null> {
  return await betterAuth.getAuthUserId(ctx);
}
