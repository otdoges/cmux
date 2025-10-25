# Better Auth Migration Summary

This document summarizes the migration from Stack Auth to Better Auth in the cmux project.

## Overview

cmux has been migrated from Stack Auth to Better Auth, a modern, framework-agnostic authentication library. This migration significantly improves performance and simplifies the authentication architecture.

## Key Benefits

1. **Better Performance**: Better Auth eliminates the need for frequent token refreshes (Stack Auth required refresh every 9 minutes), reducing network overhead
2. **Simplified Architecture**: Fewer external dependencies and simpler integration with Convex
3. **Better Developer Experience**: More control over authentication flows and better TypeScript support
4. **Linux Support**: Full Linux support has been added alongside the Better Auth migration
5. **Reduced Complexity**: Removed webhook-based user synchronization in favor of direct database integration

## Changes Made

### 1. Dependencies Updated

**Added:**
- `better-auth@1.3.27` (exact version)
- `@convex-dev/better-auth@^0.10.2`

**Removed:**
- `@stackframe/stack`
- `@stackframe/js`
- `@stackframe/react`

### 2. Convex Configuration

**New Files:**
- `/packages/convex/convex/auth.ts` - Better Auth instance configuration
- `/packages/convex/_shared/ensureAuthBetterAuth.ts` - Helper functions for auth in Convex queries/mutations

**Modified Files:**
- `/packages/convex/convex/convex.config.ts` - Registered Better Auth component
- `/packages/convex/convex/http.ts` - Added Better Auth HTTP routes at `/auth/*`
- `/packages/convex/convex/auth.config.ts` - To be removed (Stack Auth specific)

### 3. Frontend Changes

**Client (Electron App):**
- `/apps/client/src/lib/auth.ts` - New Better Auth client configuration
- `/apps/client/src/lib/better-auth-client.ts` - Convex integration setup
- `/apps/client/src/providers.tsx` - Removed Stack Auth providers, simplified provider tree
- `/apps/client/src/components/sign-in-component.tsx` - Custom sign-in form replacing Stack Auth's pre-built component

**WWW (Next.js App):**
- `/apps/www/lib/auth.ts` - Better Auth server instance

### 4. Environment Variables

**Removed (Stack Auth):**
- `NEXT_PUBLIC_STACK_PROJECT_ID`
- `NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY`
- `STACK_SECRET_SERVER_KEY`
- `STACK_SUPER_SECRET_ADMIN_KEY`
- `STACK_DATA_VAULT_SECRET`
- `STACK_WEBHOOK_SECRET`

**Added (Better Auth):**
- `BETTER_AUTH_SECRET` (min 32 characters) - Secret for encrypting sessions and tokens
- `BETTER_AUTH_BASE_URL` (optional) - Base URL for auth endpoints
- `GITHUB_CLIENT_ID` (optional) - GitHub OAuth client ID
- `GITHUB_CLIENT_SECRET` (optional) - GitHub OAuth client secret
- `GOOGLE_CLIENT_ID` (optional) - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` (optional) - Google OAuth client secret

**Modified Environment Files:**
- `/packages/convex/_shared/convex-env.ts`
- `/apps/www/lib/utils/www-env.ts`
- `/apps/client/src/client-env.ts`

### 5. Linux Support

**electron-builder Configuration:**
- Added full Linux support with targets: AppImage, deb, rpm, tar.gz
- Enhanced Windows support with nsis and zip targets
- Added desktop entry configuration for Linux

**Homepage Updates:**
- Changed "Linux (preview)" to "Linux" to indicate full support
- Updated Windows status from "waitlist" to "coming soon"

## Migration Steps for Deployment

### 1. Generate Better Auth Secret

```bash
# Generate a secure 32+ character secret
openssl rand -base64 32
```

### 2. Update Environment Variables

Update your `.env` file with:

```bash
# Better Auth Configuration
BETTER_AUTH_SECRET="your-generated-secret-here"
BETTER_AUTH_BASE_URL="https://your-domain.com" # Optional

# OAuth Providers (Optional)
GITHUB_CLIENT_ID="your-github-client-id"
GITHUB_CLIENT_SECRET="your-github-client-secret"
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"
```

### 3. Install Dependencies

```bash
# Using bun (recommended)
bun install

# Or using npm
npm install
```

### 4. Deploy Convex Changes

```bash
cd packages/convex
bun run deploy:prod
```

### 5. Update Your Application

The Better Auth component will automatically create the necessary database tables in Convex on first deployment.

## Authentication Flows

### Email/Password Authentication

Better Auth supports email/password authentication out of the box:

```typescript
// Sign up
await authClient.signUp.email({
  email: "user@example.com",
  password: "secure-password",
  name: "User Name"
});

// Sign in
await authClient.signIn.email({
  email: "user@example.com",
  password: "secure-password"
});
```

### OAuth Authentication

When configured, users can sign in with GitHub or Google:

```typescript
// GitHub OAuth
await authClient.signIn.social({
  provider: "github"
});

// Google OAuth
await authClient.signIn.social({
  provider: "google"
});
```

### Session Management

Sessions are managed automatically by Better Auth:

```typescript
// Get current session
const session = authClient.useSession();

// Sign out
await authClient.signOut();
```

## Convex Integration

### Using Auth in Queries/Mutations

```typescript
import { ensureAuth, ensureAuthUserId } from "../_shared/ensureAuthBetterAuth";
import { query, mutation } from "./_generated/server";

export const myQuery = query({
  handler: async (ctx) => {
    // Throws error if not authenticated
    const user = await ensureAuth(ctx);

    // Or just get the user ID
    const userId = await ensureAuthUserId(ctx);

    // Your query logic here
  }
});
```

## Performance Improvements

1. **Eliminated Token Refresh Overhead**: Stack Auth required refreshing access tokens every 9 minutes. Better Auth uses longer-lived sessions, reducing network requests.

2. **Removed Webhook Dependency**: Stack Auth used Svix webhooks to sync user data to Convex. Better Auth stores data directly in Convex, eliminating webhook latency and potential sync issues.

3. **Simplified Provider Tree**: Removed multiple nested auth providers from the React component tree, improving render performance.

4. **Reduced Bundle Size**: Better Auth is lighter than Stack Auth, resulting in smaller client bundles.

## Breaking Changes

### For Users

- Existing Stack Auth sessions will be invalidated
- Users will need to sign in again with their credentials
- Email/password accounts need to be recreated (Stack Auth user data is not migrated)

### For Developers

- All Stack Auth imports must be replaced with Better Auth equivalents
- Custom hooks using `useUser()` from Stack Auth need to be updated to `authClient.useSession()`
- Team/permission management code needs to be rewritten (Better Auth doesn't have built-in team support)

## TODO: Remaining Work

The following items still need to be completed:

1. **Remove Stack Auth Code**:
   - Delete `/packages/convex/convex/stack_webhook.ts`
   - Delete `/packages/convex/convex/stack_webhook_actions.ts`
   - Delete `/packages/convex/_shared/stack-webhook-schema.ts`
   - Delete `/apps/client/src/lib/stack.ts` (replaced by `better-auth-client.ts`)
   - Delete `/apps/client/src/lib/cachedGetUser.ts` (no longer needed)
   - Delete `/apps/www/lib/utils/stack.ts`

2. **Update Database Schema**:
   - Remove Stack-specific tables/fields from schema.ts
   - Add Better Auth compatible user fields
   - Create migration for existing data (if applicable)

3. **Update Team Management**:
   - Implement custom team management (Better Auth doesn't include this)
   - Update team-related queries and mutations
   - Update frontend team picker components

4. **Update Backend Routes**:
   - Replace Stack Auth middleware in Hono routes
   - Update auth verification in `/apps/www/lib/utils/auth.ts`
   - Update team verification logic

5. **Testing**:
   - Test email/password authentication flow
   - Test OAuth flows (GitHub, Google)
   - Test session persistence
   - Test Convex auth integration
   - Test Electron app authentication

6. **Documentation**:
   - Update README with new environment variables
   - Document OAuth provider setup
   - Add troubleshooting guide

## Support

For questions or issues with the migration, please:

1. Check the Better Auth documentation: https://better-auth.com/docs
2. Check the Convex Better Auth component docs: https://github.com/get-convex/better-auth
3. Open an issue on the cmux GitHub repository

## Notes

- Better Auth requires Convex 1.25.0 or later
- Session tokens are stored in cookies by default
- Email verification is disabled by default (set `requireEmailVerification: true` in production)
- The migration maintains backward compatibility with the existing Convex data structure where possible
