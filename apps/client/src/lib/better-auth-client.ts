import { client as wwwOpenAPIClient } from "@cmux/www-openapi-client/client.gen";
import { authClient } from "./auth";
import { signalConvexAuthReady } from "../contexts/convex/convex-auth-ready";
import { convexQueryClient } from "../contexts/convex/convex-query-client";
import { WWW_ORIGIN } from "./wwwOrigin";

// Set up Convex auth with Better Auth
// Better Auth will manage the session and provide the token to Convex
convexQueryClient.convexClient.setAuth(async () => {
  const session = authClient.useSession();
  if (session.data?.session) {
    return session.data.session.token;
  }
  return null;
}, (isAuthenticated) => {
  signalConvexAuthReady(isAuthenticated);
});

// Set up API client with auth headers
const fetchWithAuth = (async (request: Request) => {
  const session = authClient.useSession();

  if (!session.data?.session) {
    throw new Error("User not authenticated");
  }

  const mergedHeaders = new Headers(request.headers);
  mergedHeaders.set("Authorization", `Bearer ${session.data.session.token}`);

  const response = await fetch(request, {
    headers: mergedHeaders,
  });

  if (!response.ok) {
    try {
      const clone = response.clone();
      const bodyText = await clone.text();
      console.error("[APIError]", {
        url: response.url,
        status: response.status,
        statusText: response.statusText,
        body: bodyText.slice(0, 2000),
      });
    } catch (e) {
      console.error("[APIError] Failed to read error body", e);
    }
  }

  return response;
}) as typeof fetch;

wwwOpenAPIClient.setConfig({
  baseUrl: WWW_ORIGIN,
  fetch: fetchWithAuth,
});
