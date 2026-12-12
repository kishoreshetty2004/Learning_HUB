"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { Sparkles } from "lucide-react";

const AVATARS = ["🦁", "🐼", "🦊", "🐯", "🦄", "🐸", "🦋", "🚀"];
const GRADES = ["UKG / Prep", "Class 1-3", "Class 4-6", "Class 7-8"];

export default function SignUpPage() {
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [avatarEmoji, setAvatarEmoji] = useState("🦁");
  const [gradeLevel, setGradeLevel] = useState("Class 1-3");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName,
          username,
          password,
          avatarEmoji,
          gradeLevel,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign up failed.");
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
    <div className="max-w-lg mx-auto px-4 py-10">
      <div className="kid-card p-8 border-2 border-orange-100">
        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto rounded-3xl bg-gradient-to-br from-orange-500 to-pink-500 text-white text-3xl flex items-center justify-center shadow-lg mb-3">
            {avatarEmoji}
          </div>
          <h1 className="font-display text-3xl font-bold text-indigo-950">
            Create Student Account
          </h1>
          <p className="text-sm font-semibold text-indigo-900/70 mt-1">
            Every child gets their own unique Student ID, unlocked levels &amp;
            mock test scores!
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
              Pick Your Buddy Avatar
            </label>
            <div className="grid grid-cols-8 gap-2">
              {AVATARS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => setAvatarEmoji(emoji)}
                  className={`text-2xl py-2 rounded-2xl border-2 transition-all cursor-pointer ${
                    avatarEmoji === emoji
                      ? "border-orange-500 bg-orange-50 scale-110 shadow-sm"
                      : "border-indigo-100 bg-white hover:bg-indigo-50"
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-extrabold text-indigo-950 mb-1.5">
                Student Name
              </label>
              <input
                type="text"
                required
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="e.g. Ananya"
                className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 font-bold text-indigo-950 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-extrabold text-indigo-950 mb-1.5">
                School Class / Level
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 font-bold text-indigo-950 focus:border-orange-500 focus:outline-none"
              >
                {GRADES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-extrabold text-indigo-950 mb-1.5">
              Choose a Username (letters, numbers, or spaces)
            </label>
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase())}
              placeholder="e.g. sri nithya"
              className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 font-bold text-indigo-950 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-extrabold text-indigo-950 mb-1.5">
              Password (at least 6 characters)
            </label>
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a secret password"
              className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-3 font-bold text-indigo-950 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full btn-3d-orange text-base py-3.5"
          >
            <Sparkles className="w-5 h-5" />
            {loading ? "Creating Student ID..." : "Create Account & Start"}
          </button>
        </form>

        <p className="text-center text-sm font-bold text-indigo-900/75 mt-6">
          Already have a Student ID?{" "}
          <Link
            href="/login"
            className="text-indigo-700 hover:underline font-extrabold"
          >
            Log In here
          </Link>
        </p>
      </div>
    </div>
  );
}
