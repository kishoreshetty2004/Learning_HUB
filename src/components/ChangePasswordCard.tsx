"use client";

import { FormEvent, useState } from "react";
import { CheckCircle2, KeyRound } from "lucide-react";

export default function ChangePasswordCard() {
  const [open, setOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 6) {
      setError("New password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New password and confirm password do not match.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not update password.");
        return;
      }
      setSuccess("Password changed successfully! Use your new password next time you log in.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      setError("Network error while changing password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="kid-card p-6 sm:p-8 border-2 border-indigo-100">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-indigo-950 flex items-center gap-2">
            <KeyRound className="w-6 h-6 text-indigo-600" />
            Account Security &amp; Change Password
          </h2>
          <p className="text-sm font-semibold text-indigo-900/75 mt-1">
            Update your password anytime based on your preference.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setOpen((prev) => !prev);
            setError("");
            setSuccess("");
          }}
          className="btn-3d-white text-sm py-2.5 px-5 shrink-0"
        >
          <KeyRound className="w-4 h-4" />
          {open ? "Close Password Form" : "Change Password"}
        </button>
      </div>

      {open ? (
        <form onSubmit={handleSubmit} className="mt-6 pt-6 border-t border-indigo-100 max-w-xl space-y-4">
          {error ? (
            <div className="rounded-2xl bg-rose-50 border-2 border-rose-200 px-4 py-3 text-sm font-bold text-rose-700">
              {error}
            </div>
          ) : null}

          {success ? (
            <div className="rounded-2xl bg-emerald-50 border-2 border-emerald-200 px-4 py-3 text-sm font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{success}</span>
            </div>
          ) : null}

          <div>
            <label className="block text-sm font-extrabold text-indigo-950 mb-1">
              Current Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-2.5 font-bold text-indigo-950 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-extrabold text-indigo-950 mb-1">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-2.5 font-bold text-indigo-950 focus:border-indigo-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-sm font-extrabold text-indigo-950 mb-1">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full rounded-2xl border-2 border-indigo-200 bg-white px-4 py-2.5 font-bold text-indigo-950 focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-3d-indigo text-sm py-3 px-6"
          >
            {loading ? "Updating Password..." : "Save New Password"}
          </button>
        </form>
      ) : null}
    </section>
  );
}
