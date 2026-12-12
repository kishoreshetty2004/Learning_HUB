"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { LogIn } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not log in.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="kid-card p-8 border-2 border-indigo-100">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-3xl flex items-center justify-center shadow-lg mb-3">
            🎒
          </div>
          <h1 className="font-display text-3xl font-bold text-indigo-950">
            Student Login
          </h1>
          <p className="text-sm font-semibold text-indigo-900/70 mt-1">
            Sign in to access your language lessons, Robot Buddy, and mock tests.
          </p>
        </div>

        {error ? (
          <div className="mb-4 rounded-2xl bg-rose-50 border-2 border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-extrabold text-indigo-950 mb-1.5">
              Username
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your username"
              className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 font-bold text-indigo-950 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold text-indigo-950 mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 font-bold text-indigo-950 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-3d-indigo text-base py-3.5"
          >
            <LogIn className="w-5 h-5" />
            {loading ? "Signing in..." : "Log In"}
          </button>
        </form>

        <p className="text-center text-sm font-bold text-indigo-900/75 mt-6">
          New student?{" "}
          <Link
            href="/signup"
            className="text-pink-600 hover:underline font-extrabold"
          >
            Create your free Student ID
          </Link>
        </p>
      </div>
    </div>
  );
}
