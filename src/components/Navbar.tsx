"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, Sparkles, Trophy, X } from "lucide-react";

export interface NavUser {
  id: string;
  studentCode: string;
  username: string;
  displayName: string;
  avatarEmoji: string;
  gradeLevel: string;
}

export default function Navbar({
  initialUser,
}: {
  initialUser: NavUser | null;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  const navLinks = [
    { href: "/", label: "Home" },
    { href: "/languages/hindi", label: "Hindi Track" },
    { href: "/#languages", label: "All 5 Languages" },
    { href: "/dashboard", label: "Student Dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b-2 border-white/80 bg-white/85 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-3 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 group"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-orange-500 via-pink-500 to-indigo-600 text-white flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform">
            अ
          </span>
          <div>
            <div className="font-display font-bold text-xl sm:text-2xl tracking-tight bg-gradient-to-r from-orange-600 via-pink-600 to-indigo-600 bg-clip-text text-transparent">
              Learning_HUB
            </div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500 -mt-1">
              School Language Hub
            </div>
          </div>
        </Link>

        {initialUser ? (
          <nav className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href.split("#")[0]) &&
                    link.href !== "/#languages";
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                    active
                      ? "bg-indigo-100 text-indigo-800"
                      : "text-indigo-950/75 hover:bg-orange-50 hover:text-orange-700"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
        ) : (
          <div className="hidden md:block" />
        )}

        <div className="hidden md:flex items-center gap-3">
          {initialUser ? (
            <>
              <Link
                href="/dashboard"
                className="flex items-center gap-2 bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 px-3.5 py-1.5 rounded-2xl hover:border-amber-400 transition-colors"
              >
                <span className="text-xl">{initialUser.avatarEmoji}</span>
                <div className="leading-tight">
                  <div className="text-sm font-extrabold text-indigo-950">
                    {initialUser.displayName}
                  </div>
                  <div className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                    <Trophy className="w-3 h-3" /> {initialUser.studentCode}
                  </div>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                {loggingOut ? "Bye..." : "Logout"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-2 rounded-xl font-bold text-sm text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors"
              >
                Student Login
              </Link>
              <Link href="/signup" className="btn-3d-orange text-sm py-2 px-4">
                <Sparkles className="w-4 h-4" />
                Sign Up Free
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle menu"
          className="md:hidden p-2 rounded-xl bg-indigo-50 text-indigo-800"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-indigo-100 bg-white px-4 py-4 space-y-2">
          {initialUser
            ? navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-2.5 rounded-xl font-bold text-indigo-950 hover:bg-orange-50"
                >
                  {link.label}
                </Link>
              ))
            : null}
          <div className="pt-2 border-t border-indigo-100 flex flex-col gap-2">
            {initialUser ? (
              <>
                <div className="flex items-center justify-between px-3 py-2 bg-amber-50 rounded-xl">
                  <span className="font-bold text-sm">
                    {initialUser.avatarEmoji} {initialUser.displayName} (
                    {initialUser.studentCode})
                  </span>
                </div>
                <button
                  onClick={handleLogout}
                  className="w-full py-2.5 rounded-xl bg-rose-100 text-rose-800 font-bold text-sm"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="btn-3d-white text-sm py-2.5"
                >
                  Student Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileOpen(false)}
                  className="btn-3d-orange text-sm py-2.5"
                >
                  Sign Up Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
