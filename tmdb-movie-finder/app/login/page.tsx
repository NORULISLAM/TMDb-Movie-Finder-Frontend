"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Frontend-only 'auth' - store a simple user marker
    localStorage.setItem("mf:user", email || "guest");
    // emulate server POST by redirecting back
    router.push("/");
  };

  return (
    <main className="container mx-auto py-20">
      <h1 className="text-3xl font-bold mb-4">Login</h1>
      <form onSubmit={handleSubmit} className="max-w-md">
        <label className="block mb-2">Email or username</label>
        <input
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full mb-4 rounded border px-3 py-2"
          placeholder="you@example.com"
          aria-label="Email or username"
        />
        <button className="px-4 py-2 bg-indigo-600 text-white rounded">
          Login
        </button>
      </form>
    </main>
  );
}
