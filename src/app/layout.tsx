import type { Metadata } from "next";
import { Bricolage_Grotesque, DM_Sans } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { GrainOverlay } from "@/components/grain-overlay";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quizzez — quizzes, hand-thrown from a prompt",
  description:
    "Generate, curate, and take quizzes across MCQ, scenario, Q&A, math and more. Pick a difficulty, type a prompt, get a quiz.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${dmSans.variable} h-full antialiased`}
    >
      <body className="relative min-h-full flex flex-col overflow-x-hidden">
        <GrainOverlay />
        <SiteHeader />
        <main className="relative flex-1">{children}</main>
        <footer className="relative border-t border-ink/10 py-8 text-center text-sm text-ink-soft">
          <p>
            Quizzez · hand-thrown quizzes · made with clay, paper & a little
            machine intelligence
          </p>
        </footer>
      </body>
    </html>
  );
}
