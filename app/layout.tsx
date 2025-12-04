import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import {
  ClerkProvider,
  SignInButton,
  SignUpButton,
  SignedIn,
  SignedOut,
  UserButton,
} from "@clerk/nextjs";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lifting Diary Course",
  description: "A Next.js app with Clerk authentication",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider>
      <html lang="en">
        <body
          className={`${geistSans.variable} ${geistMono.variable} antialiased`}
        >
          <header style={{ padding: "1rem", borderBottom: "1px solid #e5e5e5", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: "600", fontSize: "1.25rem" }}>Lifting Diary</div>
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <SignedOut>
                <SignInButton mode="modal">
                  <button style={{
                    padding: "0.5rem 1rem",
                    border: "1px solid #e5e5e5",
                    borderRadius: "0.375rem",
                    background: "transparent",
                    cursor: "pointer",
                    fontWeight: "500",
                    transition: "all 0.2s"
                  }}>
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button style={{
                    padding: "0.5rem 1rem",
                    border: "none",
                    borderRadius: "0.375rem",
                    background: "#000",
                    color: "#fff",
                    cursor: "pointer",
                    fontWeight: "500",
                    transition: "all 0.2s"
                  }}>
                    Sign Up
                  </button>
                </SignUpButton>
              </SignedOut>
              <SignedIn>
                <UserButton />
              </SignedIn>
            </div>
          </header>
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
