"use client";

import { isElectron } from "@/lib/electron";
import { WWW_ORIGIN } from "@/lib/wwwOrigin";
import { authClient } from "@/lib/auth";
import { AnimatePresence, motion } from "framer-motion";
import { type CSSProperties, useState } from "react";

function SignInForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isSignUp) {
        await authClient.signUp.email({
          email,
          password,
          name: email.split("@")[0],
        });
      } else {
        await authClient.signIn.email({
          email,
          password,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md p-6 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900">
      <h2 className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-6">
        {isSignUp ? "Create account" : "Sign in"}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-700 dark:text-neutral-300 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-3 py-2 rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100"
          />
        </div>
        {error && (
          <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="w-full px-4 py-2 rounded-md bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Loading..." : isSignUp ? "Sign up" : "Sign in"}
        </button>
      </form>
      <button
        onClick={() => setIsSignUp(!isSignUp)}
        className="mt-4 text-sm text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100"
      >
        {isSignUp ? "Already have an account? Sign in" : "Need an account? Sign up"}
      </button>
    </div>
  );
}

export function SignInComponent() {
  const session = authClient.useSession();
  const showSignIn = !session.data?.session;
  const showEmbeddedSignIn = !isElectron || import.meta.env.DEV;

  return (
    <AnimatePresence mode="wait">
      {showSignIn ? (
        <motion.div
          key="signin"
          className="absolute inset-0 w-screen h-dvh flex items-center justify-center bg-white dark:bg-black z-[var(--z-global-blocking)]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {isElectron ? (
            <div
              className="absolute top-0 left-0 right-0 h-[24px]"
              style={{ WebkitAppRegion: "drag" } as CSSProperties}
            />
          ) : null}
          {isElectron ? (
            <div className="flex flex-col items-center gap-4">
              <div className="text-center mb-4">
                <p className="text-neutral-900 dark:text-neutral-100 font-medium">
                  Sign in required
                </p>
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  We'll open your browser to continue.
                </p>
              </div>
              <button
                onClick={() => {
                  const url = `${WWW_ORIGIN}/auth/signin`;
                  window.open(url, "_blank", "noopener,noreferrer");
                }}
                className="px-4 py-2 rounded-md bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 hover:opacity-90"
              >
                Sign in with browser
              </button>
              {showEmbeddedSignIn && <SignInForm />}
            </div>
          ) : (
            <SignInForm />
          )}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
