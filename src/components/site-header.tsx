"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { buttonClasses } from "@/components/ui/button";
import { AiStatusBadge } from "@/components/ai-status-badge";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/quizzes", label: "Library" },
  { href: "/create", label: "Create" },
];

export function SiteHeader() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <Link href="/" className="group flex items-center gap-2.5">
          <motion.span
            whileHover={{ rotate: -12, scale: 1.08 }}
            transition={{ type: "spring", stiffness: 300, damping: 12 }}
            className="grid h-9 w-9 place-items-center rounded-blob bg-clay text-cream"
          >
            <span className="font-display text-lg font-bold">Q</span>
          </motion.span>
          <span className="font-display text-xl font-bold tracking-tight">
            Quizzez
          </span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 sm:flex">
          {NAV.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  active ? "text-ink" : "text-ink-soft hover:text-ink",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-ink/8"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                  />
                )}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-3">
          <AiStatusBadge className="hidden md:inline-flex" />
          <Link href="/create" className={buttonClasses("clay", "sm")}>
            + New quiz
          </Link>
        </div>
      </div>
    </header>
  );
}
