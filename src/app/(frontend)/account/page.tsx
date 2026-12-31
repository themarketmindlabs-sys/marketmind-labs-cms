
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth/server";

export default async function AccountPage() {
  const { data: session, error } = await auth.getSession();

  if (error || !session?.user) {
    redirect("/signin");
  }

  return (
    <main style={{ maxWidth: 800, margin: "80px auto", padding: 24 }}>
      <h1>My Account</h1>
      <p>Welcome, {session.user.name}!</p>

      <div style={{ marginTop: 24 }}>
        <p><strong>Name:</strong> {session.user.name}</p>
        <p><strong>Email:</strong> {session.user.email}</p>
        <p>
          <strong>Email verified:</strong>{" "}
          {session.user.emailVerified ? "Yes" : "No"}
        </p>
      </div>
    </main>
  );
}
