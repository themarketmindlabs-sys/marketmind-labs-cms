
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleVerify(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { error } = await authClient.emailOtp.verifyEmail({
        email: email.trim().toLowerCase(),
        otp: otp.trim(),
      });

      if (error) {
        setMessage(error.message || "Verification failed. Check your code.");
        return;
      }

      setMessage("Your email has been verified successfully. Redirecting...");

      window.location.assign("/account");
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Verification failed."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (!email.trim()) {
      setMessage("Please enter your email address first.");
      return;
    }

    setMessage("");
    setResending(true);

    try {
      const { error } =
        await authClient.emailOtp.sendVerificationOtp({
          email: email.trim().toLowerCase(),
          type: "email-verification",
        });

      if (error) {
        setMessage(error.message || "Could not resend the verification code.");
      } else {
        setMessage("A new verification code has been requested. Check your inbox.");
      }
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Could not resend the code."
      );
    } finally {
      setResending(false);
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
      <h1>Verify your email</h1>

      <p>
        Enter the six-digit verification code sent to your email address.
      </p>

      <form onSubmit={handleVerify}>
        <label htmlFor="email">Email address</label>

        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          autoComplete="email"
          placeholder="Enter your registered email"
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 18px",
            boxSizing: "border-box",
          }}
        />

        <label htmlFor="otp">Verification code</label>

        <input
          id="otp"
          type="text"
          inputMode="numeric"
          pattern="[0-9]{6}"
          maxLength={6}
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
          required
          autoComplete="one-time-code"
          placeholder="Enter 6-digit code"
          style={{
            display: "block",
            width: "100%",
            padding: 12,
            margin: "8px 0 18px",
            boxSizing: "border-box",
            letterSpacing: 4,
          }}
        />

        <button
          type="submit"
          disabled={loading || otp.length !== 6}
          style={{
            width: "100%",
            padding: 14,
            cursor: loading ? "not-allowed" : "pointer",
            opacity: loading || otp.length !== 6 ? 0.6 : 1,
          }}
        >
          {loading ? "Verifying..." : "Verify email"}
        </button>
      </form>

      <button
        type="button"
        onClick={handleResend}
        disabled={resending || loading}
        style={{
          width: "100%",
          padding: 12,
          marginTop: 14,
          cursor: resending ? "not-allowed" : "pointer",
        }}
      >
        {resending ? "Sending..." : "Resend verification code"}
      </button>

      {message && (
        <p role="status" aria-live="polite" style={{ marginTop: 20, lineHeight: 1.6 }}>
          {message}
        </p>
      )}
    </main>
  );
}
