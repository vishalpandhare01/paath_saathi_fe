import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Upskill — Internal Learning Dashboard",
  description:
    "Single-screen coach and learner progress dashboard for goals, earned skills, at-risk tracking, and next-course enrollment.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-100/75 font-sans text-slate-900">
        {children}
      </body>
    </html>
  );
}
