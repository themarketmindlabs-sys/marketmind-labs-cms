
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function SignInPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignIn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const { data, error } = await authClient.signIn.email({
        email,
        password,
      });

      if (error) {
        setMessage(error.message || "Sign-in failed.");
      } else {
        setMessage(`Signed in successfully as ${data?.user?.email || email}.`);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignOut() {
    setLoading(true);
    setMessage("");

    try {
      const { error } = await authClient.signOut();

      if (error) {
        setMessage(error.message || "Sign-out failed.");
      } else {
        setPassword("");
        setMessage("Signed out successfully. Your session has been closed.");
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ maxWidth: 460, margin: "80px auto", padding: 24 }}>
      <h1>Sign in</h1>
      <p>Access your MarketMind Labs account.</p>

      <form onSubmit={handleSignIn}>
        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          style={{ display: "block", width: "100%", padding: 12, margin: "8px 0 18px" }}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          autoComplete="current-password"
          style={{ display: "block", width: "100%", padding: 12, margin: "8px 0 18px" }}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Please wait..." : "Sign in"}
        </button>
      </form>

      <hr style={{ margin: "28px 0" }} />

      <button type="button" onClick={handleSignOut} disabled={loading}>
        Sign out of current session
      </button>

      {message && <p role="status">{message}</p>}
    </main>
  );
}
