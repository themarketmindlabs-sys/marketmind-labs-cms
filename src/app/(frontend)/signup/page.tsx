
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setVerificationPending(false);

    const trimmedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setMessage("Please enter your full name.");
      return;
    }

    if (password.length < 8) {
      setMessage("Your password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await authClient.signUp.email({
        name: trimmedName,
        email: normalizedEmail,
        password,
        callbackURL: "/account",
      });

      if (error) {
        setMessage(error.message || "Registration failed. Please try again.");
        return;
      }

      setPassword("");
      setVerificationPending(true);

      setMessage(
        data?.user?.email
          ? `Account created for ${data.user.email}. Please verify your email to complete registration.`
          : "Your account registration was submitted. Please verify your email."
      );
    } catch (err) {
      setMessage(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        width: "100%",
        maxWidth: 460,
        margin: "80px auto",
        padding: 24,
        boxSizing: "border-box",
      }}
    >
      <h1>Create your account</h1>

      <p>Register with MarketMind Labs to access your account.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="name">Full name</label>

        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          autoComplete="name"
          maxLength={255}
          placeholder="Enter your full name"
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 18px",
            boxSizing: "border-box",
          }}
        />

        <label htmlFor="email">Email address</label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          placeholder="Enter your email address"
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 18px",
            boxSizing: "border-box",
          }}
        />

        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
          placeholder="Create a password"
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 18px",
            boxSizing: "border-box",
          }}
        />

        <button
          type="submit"
          disabled={loading}
          style={{
            width: "100%",
            padding: 14,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading ? 0.7 : 1,
          }}
        >
          {loading ? "Creating account..." : "Create account"}
        </button>
      </form>

      {message && (
        <p
          role="status"
          aria-live="polite"
          style={{ marginTop: 20, lineHeight: 1.6 }}
        >
          {message}
        </p>
      )}

      {verificationPending && (
        <p style={{ marginTop: 16 }}>
          <a href="/verify-email">Continue to email verification</a>
        </p>
      )}

      <p style={{ marginTop: 24, fontSize: 14 }}>
        Already have an account?{" "}
        <a href="/signin">Sign in</a>
      </p>
    </main>
  );
}
