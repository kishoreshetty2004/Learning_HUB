import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import { getCurrentUser } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Learning_HUB | Multi-Language School Learning Hub (Basic to Pro)",
  description:
    "Learn Hindi, Kannada, Sanskrit, Malayalam, and English from Varnamala & Barakhadi to school sentences with bilingual flashcards, a Robot Buddy webcam focus monitor, and mock tests.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600;700&family=Noto+Sans+Devanagari:wght@500;700&family=Noto+Sans+Kannada:wght@500;700&family=Noto+Sans+Malayalam:wght@500;700&family=Nunito:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased flex flex-col min-h-screen">
        <Navbar initialUser={user} />
        <main className="flex-1">{children}</main>
        <footer className="mt-16 border-t-2 border-indigo-100 bg-white/75 backdrop-blur-sm py-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-indigo-900/75">
            <div className="flex items-center gap-2 font-display font-semibold text-indigo-950">
              <span className="text-xl">🚀</span>
              <span>Learning_HUB School Learning Hub</span>
            </div>
            <p className="text-center">
              Built for school foundational literacy: Varnamala • Matra • Barakhadi • Words • Sentences
            </p>
            <p className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              🔒 Camera Focus Buddy runs 100% locally in your browser
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
